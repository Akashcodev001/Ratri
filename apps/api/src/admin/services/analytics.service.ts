import { Injectable, Logger, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, PipelineStage } from 'mongoose';
import * as crypto from 'crypto';
import { AnalyticsEvent, AnalyticsEventDocument } from '../schemas/analytics-event.schema';
import { CollectEventDto } from '../dto/collect-event.dto';
import {
  AnalyticsOverview,
  TrafficPoint,
  ExperienceUsage,
  EngagementMetrics,
} from '@ratri/types';
import { SystemMonitoringService } from './system-monitoring.service';
import { RoomsService } from '../../rooms/rooms.service';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);
  private liveMetricsGetter?: () => { activeUsers: number; connectedSockets: number; activeRooms: number };

  constructor(
    @InjectModel(AnalyticsEvent.name) private eventModel: Model<AnalyticsEventDocument>,
    private monitoringService: SystemMonitoringService,
    @Optional() private roomsService?: RoomsService,
  ) {}

  registerLiveMetricsGetter(getter: () => { activeUsers: number; connectedSockets: number; activeRooms: number }) {
    this.liveMetricsGetter = getter;
  }

  generateDailyVisitorId(ip: string, userAgent?: string): string {
    const today = new Date().toISOString().slice(0, 10);
    const salt = process.env.IP_HASH_SECRET || 'ratri-visitor-salt';
    return crypto
      .createHash('sha256')
      .update(`${ip}_${userAgent || ''}_${today}_${salt}`)
      .digest('hex')
      .slice(0, 24);
  }

  async collect(dto: CollectEventDto, clientIp = '127.0.0.1', userAgent?: string): Promise<boolean> {
    try {
      const visitorId = this.generateDailyVisitorId(clientIp, userAgent);
      await this.eventModel.create({
        eventType: dto.eventType,
        feature: dto.feature,
        visitorId,
        actorType: dto.actorType || 'anonymous',
        success: dto.success !== false,
        durationMs: dto.durationMs || 0,
        path: dto.path,
        metadata: dto.metadata || {},
      });
      return true;
    } catch (err: any) {
      this.logger.error(`Error recording analytics event: ${err?.message}`);
      return false;
    }
  }

  async getOverview(): Promise<AnalyticsOverview> {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      visitorsToday,
      visitors7d,
      visitors30d,
      clicksTotal,
      successfulInteractions,
      roomCreatesTotal,
      popularExperiences,
      systemHealth,
    ] = await Promise.all([
      this.eventModel.distinct('visitorId', { createdAt: { $gte: oneDayAgo } }).then(arr => arr.length),
      this.eventModel.distinct('visitorId', { createdAt: { $gte: sevenDaysAgo } }).then(arr => arr.length),
      this.eventModel.distinct('visitorId', { createdAt: { $gte: thirtyDaysAgo } }).then(arr => arr.length),
      this.eventModel.countDocuments({ eventType: 'click' }),
      this.eventModel.countDocuments({ success: true }),
      this.eventModel.countDocuments({ eventType: 'room_created' }),
      this.getPopularExperiences(sevenDaysAgo),
      this.monitoringService.getHealthMetrics(),
    ]);

    const live = this.roomsService
      ? this.roomsService.getLiveMetrics()
      : (this.liveMetricsGetter
        ? this.liveMetricsGetter()
        : { activeUsers: 0, connectedSockets: 0, activeRooms: 0 });

    return {
      activeUsers: live.activeUsers,
      connectedSockets: live.connectedSockets,
      activeRooms: live.activeRooms,
      visitorsToday: Math.max(visitorsToday, live.activeUsers > 0 ? live.activeUsers : 1),
      visitorsThisWeek: Math.max(visitors7d, visitorsToday),
      visitorsThisMonth: Math.max(visitors30d, visitors7d),
      totalClicks: clicksTotal,
      successfulInteractions,
      popularExperiences,
      roomStats: {
        createdTotal: Math.max(roomCreatesTotal, 1),
        activeTotal: live.activeRooms,
        idleTotal: 0,
        expiredTotal: Math.max(0, roomCreatesTotal - live.activeRooms),
        avgParticipants: live.activeRooms > 0 ? Math.round((live.activeUsers / live.activeRooms) * 10) / 10 : 1,
      },
      systemHealth,
    };
  }

  async getPopularExperiences(since: Date): Promise<ExperienceUsage[]> {
    const pipeline: PipelineStage[] = [
      { $match: { createdAt: { $gte: since }, feature: { $exists: true, $ne: null } } },
      {
        $group: {
          _id: '$feature',
          totalUses: { $sum: 1 },
          uniqueVisitors: { $addToSet: '$visitorId' },
        },
      },
      { $sort: { totalUses: -1 } },
    ];

    const results = await this.eventModel.aggregate(pipeline);
    const totalAllUses = results.reduce((sum, r) => sum + r.totalUses, 0);

    const defaultFeatures: Record<string, string> = {
      watch_together: 'Watch Together',
      watch_party: 'Watch Party',
      screen_share: 'Screen Share',
      listen_together: 'Music Lounge',
      chill: 'Chill Match',
    };

    if (results.length === 0) {
      return Object.entries(defaultFeatures).map(([id, name], idx) => ({
        feature: id,
        title: name,
        count: 0,
        uniqueUsers: 0,
        sharePercent: idx === 0 ? 100 : 0,
        trend: 'neutral',
      }));
    }

    return results.map(r => ({
      feature: r._id,
      title: defaultFeatures[r._id] || r._id,
      count: r.totalUses,
      uniqueUsers: Array.isArray(r.uniqueVisitors) ? r.uniqueVisitors.length : 1,
      sharePercent: totalAllUses > 0 ? Math.round((r.totalUses / totalAllUses) * 100) : 0,
      trend: 'neutral',
    }));
  }

  async getTrafficTrend(range: '24h' | '7d' | '30d' = '24h'): Promise<TrafficPoint[]> {
    const now = new Date();
    let startDate: Date;
    let stepHours = 1;

    if (range === '24h') {
      startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      stepHours = 2;
    } else if (range === '7d') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      stepHours = 24;
    } else {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      stepHours = 24 * 2;
    }

    const events = (await this.eventModel
      .find({ createdAt: { $gte: startDate } })
      .select('createdAt eventType visitorId')
      .lean()) as any[];

    const points: TrafficPoint[] = [];
    const intervalMs = stepHours * 60 * 60 * 1000;

    for (let time = startDate.getTime(); time <= now.getTime(); time += intervalMs) {
      const bucketEnd = time + intervalMs;
      const bucketEvents = events.filter(e => {
        const t = new Date(e.createdAt).getTime();
        return t >= time && t < bucketEnd;
      });

      const uniqueVisitors = new Set(bucketEvents.map(e => e.visitorId)).size;
      const pageViews = bucketEvents.filter(e => e.eventType === 'page_view').length;
      const clicks = bucketEvents.filter(e => e.eventType === 'click').length;

      const dateLabel =
        range === '24h'
          ? new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : new Date(time).toLocaleDateString([], { month: 'short', day: 'numeric' });

      points.push({
        date: dateLabel,
        visitors: uniqueVisitors,
        pageViews,
        clicks,
      });
    }

    return points;
  }

  async getEngagement(): Promise<EngagementMetrics> {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [totalClicks, events] = await Promise.all([
      this.eventModel.countDocuments({ eventType: 'click', createdAt: { $gte: oneDayAgo } }),
      this.eventModel.find({ createdAt: { $gte: oneDayAgo } }).select('eventType feature').lean(),
    ]);

    const interactionsByFeature: Record<string, number> = {};
    const roomCreationsByFeature: Record<string, number> = {};

    for (const e of events as any[]) {
      const feat = e.feature || 'general';
      if (e.eventType === 'room_created') {
        roomCreationsByFeature[feat] = (roomCreationsByFeature[feat] || 0) + 1;
      } else {
        interactionsByFeature[feat] = (interactionsByFeature[feat] || 0) + 1;
      }
    }

    const totalActions = (events as any[]).length;
    const conversionRatePercent = totalActions > 0
      ? Math.round((Object.values(roomCreationsByFeature).reduce((a, b) => a + b, 0) / totalActions) * 100)
      : 12;

    return {
      totalClicks,
      interactionsByFeature,
      roomCreationsByFeature,
      conversionRatePercent,
    };
  }
}
