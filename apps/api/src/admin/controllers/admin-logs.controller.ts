import { Controller, Get, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { SystemMonitoringService } from '../services/system-monitoring.service';
import { AdminAuthGuard } from '../guards/admin-auth.guard';
import { AdminRolesGuard } from '../guards/admin-roles.guard';
import { AdminRoles } from '../decorators/admin-roles.decorator';

@UseGuards(AdminAuthGuard, AdminRolesGuard)
@Controller('admin/logs')
export class AdminLogsController {
  constructor(private monitoringService: SystemMonitoringService) {}

  @AdminRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT', 'READ_ONLY')
  @Get()
  async getErrorLogs(
    @Query('limit') limit = 50,
    @Query('page') page = 1,
    @Query('resolved') resolved?: string,
  ) {
    const lim = Math.min(100, Math.max(1, Number(limit) || 50));
    const pg = Math.max(1, Number(page) || 1);
    const isResolved = resolved === 'true';
    return this.monitoringService.getErrors(lim, pg, isResolved);
  }

  @AdminRoles('SUPER_ADMIN', 'ADMIN')
  @Patch(':fingerprint/resolve')
  async resolveError(@Param('fingerprint') fingerprint: string) {
    const success = await this.monitoringService.resolveError(fingerprint);
    return { success };
  }
}
