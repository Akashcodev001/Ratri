import { Injectable, Logger } from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Connection } from 'mongoose';
import * as crypto from 'crypto';
import { SystemErrorLog, SystemErrorLogDocument } from '../schemas/system-error-log.schema';
import { SystemHealthMetrics, SystemErrorItem } from '@ratri/types';

export interface LogErrorParams {
  level?: 'error' | 'warn' | 'critical';
  service?: string;
  message: string;
  errorCode?: string;
  path?: string;
  method?: string;
  statusCode?: number;
  stackTrace?: string;
}

@Injectable()
export class SystemMonitoringService {
  private readonly logger = new Logger(SystemMonitoringService.name);
  private socketCountGetter?: () => { sockets: number; users: number; rooms: number };

  constructor(
    @InjectModel(SystemErrorLog.name) private errorLogModel: Model<SystemErrorLogDocument>,
    @InjectConnection() private connection: Connection,
  ) {}

  registerSocketMetricsGetter(getter: () => { sockets: number; users: number; rooms: number }) {
    this.socketCountGetter = getter;
  }

  async getHealthMetrics(): Promise<SystemHealthMetrics> {
    const mem = process.memoryUsage();
    let dbStatus: 'healthy' | 'degraded' | 'unavailable' = 'healthy';
    let dbLatencyMs = 0;

    try {
      const start = Date.now();
      if (this.connection.db) {
        await this.connection.db.admin().ping();
      }
      dbLatencyMs = Date.now() - start;
      if (dbLatencyMs > 500) {
        dbStatus = 'degraded';
      }
    } catch {
      dbStatus = 'unavailable';
      dbLatencyMs = -1;
    }

    const socketMetrics = this.socketCountGetter
      ? this.socketCountGetter()
      : { sockets: 0, users: 0, rooms: 0 };

    // Calculate recent error count in the last 15 minutes
    const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000);
    const recentErrors = await this.errorLogModel.countDocuments({
      lastSeenAt: { $gte: fifteenMinsAgo },
      resolved: false,
    });

    const errorRate = Math.min(100, Math.round((recentErrors / Math.max(1, socketMetrics.sockets + 10)) * 100));

    let overallStatus: 'healthy' | 'degraded' | 'unavailable' = 'healthy';
    if (dbStatus === 'unavailable') {
      overallStatus = 'unavailable';
    } else if (dbStatus === 'degraded' || errorRate > 15) {
      overallStatus = 'degraded';
    }

    return {
      status: overallStatus,
      apiAvailable: true,
      dbConnected: dbStatus !== 'unavailable',
      socketConnected: true,
      uptimeSeconds: Math.floor(process.uptime()),
      memoryUsageMb: Math.round(mem.heapUsed / 1024 / 1024),
      memoryHeapTotalMb: Math.round(mem.rss / 1024 / 1024),
      totalRooms: Math.max(socketMetrics.rooms, 1),
      activeRooms: socketMetrics.rooms,
      connectedSockets: socketMetrics.sockets,
      activeParticipants: socketMetrics.users,
      errorRateLastHour: errorRate,
      dbLatencyMs,
      timestamp: new Date().toISOString(),
    };
  }

  generateFingerprint(message: string, path?: string, errorCode?: string): string {
    const raw = `${errorCode || ''}_${path || ''}_${message.slice(0, 100)}`;
    return crypto.createHash('sha256').update(raw).digest('hex').slice(0, 16);
  }

  async recordError(params: LogErrorParams): Promise<void> {
    try {
      const fingerprint = this.generateFingerprint(params.message, params.path, params.errorCode);
      await this.errorLogModel.findOneAndUpdate(
        { fingerprint, resolved: false },
        {
          $setOnInsert: {
            fingerprint,
            level: params.level === 'critical' ? 'fatal' : (params.level || 'error'),
            service: params.service || 'api',
            message: params.message,
            errorCode: params.errorCode,
            path: params.path,
            method: params.method,
            statusCode: params.statusCode,
            stackTrace: params.stackTrace,
            firstSeenAt: new Date(),
          },
          $inc: { occurrences: 1 },
          $set: { lastSeenAt: new Date() },
        },
        { upsert: true, returnDocument: 'after' }
      );
    } catch (err: any) {
      this.logger.error(`Failed to record system error: ${err?.message}`);
    }
  }

  async getErrors(limit = 50, page = 1, showResolved = false): Promise<{ errors: SystemErrorItem[]; total: number }> {
    const query = showResolved ? {} : { resolved: false };
    const skip = (page - 1) * limit;

    const [rawErrors, total] = await Promise.all([
      this.errorLogModel.find(query).sort({ lastSeenAt: -1 }).skip(skip).limit(limit).lean(),
      this.errorLogModel.countDocuments(query),
    ]);

    const errors: SystemErrorItem[] = rawErrors.map((err: any) => ({
      id: err._id.toString(),
      level: err.level === 'fatal' ? 'critical' : (err.level as 'error' | 'warn' | 'critical'),
      service: err.service,
      message: err.message,
      errorCode: err.errorCode,
      fingerprint: err.fingerprint,
      path: err.path,
      method: err.method,
      statusCode: err.statusCode,
      stackTrace: err.stackTrace,
      occurrences: err.occurrences,
      firstSeenAt: err.firstSeenAt ? err.firstSeenAt.toISOString() : new Date().toISOString(),
      lastSeenAt: err.lastSeenAt ? err.lastSeenAt.toISOString() : new Date().toISOString(),
      resolved: Boolean(err.resolved),
    }));

    return { errors, total };
  }

  async resolveError(fingerprint: string): Promise<boolean> {
    const res = await this.errorLogModel.updateMany(
      { fingerprint },
      { $set: { resolved: true } }
    );
    return res.modifiedCount > 0;
  }
}
