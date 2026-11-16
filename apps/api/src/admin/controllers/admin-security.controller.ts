import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AdminAuditService } from '../services/admin-audit.service';
import { AdminAuthGuard } from '../guards/admin-auth.guard';
import { AdminRolesGuard } from '../guards/admin-roles.guard';
import { AdminRoles } from '../decorators/admin-roles.decorator';

@UseGuards(AdminAuthGuard, AdminRolesGuard)
@Controller('admin/security')
export class AdminSecurityController {
  constructor(private auditService: AdminAuditService) {}

  @AdminRoles('SUPER_ADMIN', 'ADMIN')
  @Get('audit')
  async getAuditLogs(
    @Query('limit') limit = 100,
    @Query('page') page = 1,
  ) {
    const lim = Math.min(200, Math.max(1, Number(limit) || 100));
    const pg = Math.max(1, Number(page) || 1);
    return this.auditService.getRecentLogs(lim, pg);
  }
}
