import { Controller, Get, Post, Body, Query, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { AnalyticsService } from '../services/analytics.service';
import { CollectEventDto } from '../dto/collect-event.dto';
import { AdminAuthGuard } from '../guards/admin-auth.guard';
import { AdminRolesGuard } from '../guards/admin-roles.guard';
import { AdminRoles } from '../decorators/admin-roles.decorator';

@Controller()
export class AdminAnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  // Public telemetry event ingestion from client
  @Post('analytics/collect')
  async collectEvent(@Body() dto: CollectEventDto, @Req() req: Request) {
    const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'];
    await this.analyticsService.collect(dto, clientIp, userAgent);
    return { success: true };
  }

  // Admin overview metrics
  @UseGuards(AdminAuthGuard, AdminRolesGuard)
  @AdminRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT', 'ANALYST', 'READ_ONLY')
  @Get('admin/analytics/overview')
  async getOverview() {
    return this.analyticsService.getOverview();
  }

  // Traffic trend chart data
  @UseGuards(AdminAuthGuard, AdminRolesGuard)
  @AdminRoles('SUPER_ADMIN', 'ADMIN', 'ANALYST', 'READ_ONLY')
  @Get('admin/analytics/traffic')
  async getTrafficTrend(@Query('range') range: '24h' | '7d' | '30d') {
    return this.analyticsService.getTrafficTrend(range || '24h');
  }

  // Engagement stats
  @UseGuards(AdminAuthGuard, AdminRolesGuard)
  @AdminRoles('SUPER_ADMIN', 'ADMIN', 'ANALYST', 'READ_ONLY')
  @Get('admin/analytics/engagement')
  async getEngagement() {
    return this.analyticsService.getEngagement();
  }
}
