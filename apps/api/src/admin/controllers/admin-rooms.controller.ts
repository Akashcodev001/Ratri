import { Controller, Get, Post, Param, Query, UseGuards, Req } from '@nestjs/common';
import { Request } from 'express';
import { RoomsService } from '../../rooms/rooms.service';
import { AdminAuthGuard } from '../guards/admin-auth.guard';
import { AdminRolesGuard } from '../guards/admin-roles.guard';
import { AdminRoles } from '../decorators/admin-roles.decorator';
import { CurrentAdmin } from '../decorators/current-admin.decorator';
import { AdminJwtPayload } from '../services/admin-auth.service';
import { AdminAuditService } from '../services/admin-audit.service';

@UseGuards(AdminAuthGuard, AdminRolesGuard)
@Controller('admin/rooms')
export class AdminRoomsController {
  constructor(
    private roomsService: RoomsService,
    private auditService: AdminAuditService,
  ) {}

  @AdminRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT', 'ANALYST', 'READ_ONLY')
  @Get()
  async getRooms(
    @Query('limit') limit = 50,
    @Query('page') page = 1,
  ) {
    const lim = Math.min(100, Math.max(1, Number(limit) || 50));
    const pg = Math.max(1, Number(page) || 1);
    return this.roomsService.listRooms(lim, pg);
  }

  @AdminRoles('SUPER_ADMIN', 'ADMIN')
  @Post(':code/terminate')
  async terminateRoom(
    @Param('code') code: string,
    @CurrentAdmin() admin: AdminJwtPayload,
    @Req() req: Request,
  ) {
    const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress;
    const room = await this.roomsService.deactivateRoomByAdmin(code, `Terminated by ${admin.email}`);

    await this.auditService.log({
      actorAdminId: admin.sub,
      actorEmail: admin.email,
      action: 'ADMIN_TERMINATE_ROOM',
      targetType: 'ROOM',
      targetId: code.toUpperCase(),
      result: 'SUCCESS',
      ip: clientIp,
      metadata: { roomCode: code },
    });

    return { success: true, room };
  }
}
