import { Controller, Post, Get, Body, Req, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { Request } from 'express';
import { AdminAuthService } from '../services/admin-auth.service';
import { AdminLoginDto } from '../dto/admin-login.dto';
import { AdminAuthGuard } from '../guards/admin-auth.guard';
import { CurrentAdmin } from '../decorators/current-admin.decorator';
import { AdminJwtPayload } from '../services/admin-auth.service';

@Controller('admin/auth')
export class AdminAuthController {
  constructor(private authService: AdminAuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: AdminLoginDto, @Req() req: Request) {
    const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress;
    return this.authService.login(dto, clientIp);
  }

  @UseGuards(AdminAuthGuard)
  @Get('me')
  async getProfile(@CurrentAdmin() admin: AdminJwtPayload) {
    return {
      id: admin.sub,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    };
  }

  @UseGuards(AdminAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@CurrentAdmin() admin: AdminJwtPayload) {
    await this.authService.logout(admin.sub, admin.sid);
    return { success: true, message: 'Logged out successfully' };
  }
}
