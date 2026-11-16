import { Controller, Get, Patch, Body, UseGuards, Req } from '@nestjs/common';
import { Request } from 'express';
import { AdminSettingsService } from '../services/admin-settings.service';
import { SystemMonitoringService } from '../services/system-monitoring.service';
import { UpdateSettingsDto } from '../dto/update-settings.dto';
import { AdminAuthGuard } from '../guards/admin-auth.guard';
import { AdminRolesGuard } from '../guards/admin-roles.guard';
import { AdminRoles } from '../decorators/admin-roles.decorator';
import { CurrentAdmin } from '../decorators/current-admin.decorator';
import { AdminJwtPayload } from '../services/admin-auth.service';

@UseGuards(AdminAuthGuard, AdminRolesGuard)
@Controller('admin')
export class AdminSettingsController {
  constructor(
    private settingsService: AdminSettingsService,
    private monitoringService: SystemMonitoringService,
  ) {}

  @AdminRoles('SUPER_ADMIN', 'ADMIN', 'READ_ONLY')
  @Get('settings')
  async getSettings() {
    return this.settingsService.getSettings();
  }

  @AdminRoles('SUPER_ADMIN')
  @Patch('settings')
  async updateSettings(
    @Body() dto: UpdateSettingsDto,
    @CurrentAdmin() admin: AdminJwtPayload,
    @Req() req: Request,
  ) {
    const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress;
    return this.settingsService.updateSettings(dto, admin.email, admin.sub, clientIp);
  }

  @AdminRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT', 'ANALYST', 'READ_ONLY')
  @Get('system/health')
  async getSystemHealth() {
    return this.monitoringService.getHealthMetrics();
  }
}
