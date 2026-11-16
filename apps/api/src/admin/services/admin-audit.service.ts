import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as crypto from 'crypto';
import { AdminAuditLog, AdminAuditLogDocument } from '../schemas/admin-audit-log.schema';
import { AdminAuditRecord } from '@ratri/types';

export interface CreateAuditLogParams {
  actorAdminId: string;
  actorEmail: string;
  action: string;
  targetType?: string;
  targetId?: string;
  result?: 'SUCCESS' | 'FAILURE';
  ip?: string;
  metadata?: Record<string, any>;
}

@Injectable()
export class AdminAuditService {
  private readonly logger = new Logger(AdminAuditService.name);

  constructor(
    @InjectModel(AdminAuditLog.name) private auditLogModel: Model<AdminAuditLogDocument>,
  ) {}

  private hashIp(ip?: string): string | undefined {
    if (!ip) return undefined;
    return crypto.createHash('sha256').update(ip + (process.env.IP_HASH_SECRET || 'ratri-audit-salt')).digest('hex').slice(0, 16);
  }

  async log(params: CreateAuditLogParams): Promise<void> {
    try {
      await this.auditLogModel.create({
        actorAdminId: params.actorAdminId,
        actorEmail: params.actorEmail,
        action: params.action,
        targetType: params.targetType,
        targetId: params.targetId,
        result: params.result || 'SUCCESS',
        ipHash: this.hashIp(params.ip),
        metadata: params.metadata || {},
      });
    } catch (err: any) {
      this.logger.error(`Failed to record admin audit log: ${err?.message}`);
    }
  }

  async getRecentLogs(limit = 100, page = 1): Promise<{ records: AdminAuditRecord[]; total: number }> {
    const skip = (page - 1) * limit;
    const [rawLogs, total] = await Promise.all([
      this.auditLogModel.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      this.auditLogModel.countDocuments(),
    ]);

    const records: AdminAuditRecord[] = rawLogs.map((log: any) => ({
      id: log._id.toString(),
      actorEmail: log.actorEmail,
      action: log.action,
      targetType: log.targetType,
      targetId: log.targetId,
      result: log.result,
      ipHash: log.ipHash,
      timestamp: log.createdAt ? log.createdAt.toISOString() : new Date().toISOString(),
      metadata: log.metadata,
    }));

    return { records, total };
  }
}
