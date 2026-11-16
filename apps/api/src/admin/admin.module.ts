import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AdminUser, AdminUserSchema } from './schemas/admin-user.schema';
import { AdminAuditLog, AdminAuditLogSchema } from './schemas/admin-audit-log.schema';
import { AnalyticsEvent, AnalyticsEventSchema } from './schemas/analytics-event.schema';
import { SystemErrorLog, SystemErrorLogSchema } from './schemas/system-error-log.schema';
import { SystemSetting, SystemSettingSchema } from './schemas/system-setting.schema';

import { AdminAuthService } from './services/admin-auth.service';
import { AnalyticsService } from './services/analytics.service';
import { SystemMonitoringService } from './services/system-monitoring.service';
import { AdminAuditService } from './services/admin-audit.service';
import { AdminSettingsService } from './services/admin-settings.service';
import { AdminSeedService } from './services/admin-seed.service';

import { AdminAuthController } from './controllers/admin-auth.controller';
import { AdminAnalyticsController } from './controllers/admin-analytics.controller';
import { AdminRoomsController } from './controllers/admin-rooms.controller';
import { AdminLogsController } from './controllers/admin-logs.controller';
import { AdminSecurityController } from './controllers/admin-security.controller';
import { AdminSettingsController } from './controllers/admin-settings.controller';

import { AdminGateway } from './gateways/admin.gateway';
import { AdminAuthGuard } from './guards/admin-auth.guard';
import { AdminRolesGuard } from './guards/admin-roles.guard';
import { RoomsModule } from '../rooms/rooms.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: AdminUser.name, schema: AdminUserSchema },
      { name: AdminAuditLog.name, schema: AdminAuditLogSchema },
      { name: AnalyticsEvent.name, schema: AnalyticsEventSchema },
      { name: SystemErrorLog.name, schema: SystemErrorLogSchema },
      { name: SystemSetting.name, schema: SystemSettingSchema },
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SIGNING_KEY', 'default-jwt-secret-key-32-bytes-fallback'),
        signOptions: { expiresIn: '8h' },
      }),
      inject: [ConfigService],
    }),
    forwardRef(() => RoomsModule),
  ],
  providers: [
    AdminAuthService,
    AnalyticsService,
    SystemMonitoringService,
    AdminAuditService,
    AdminSettingsService,
    AdminSeedService,
    AdminGateway,
    AdminAuthGuard,
    AdminRolesGuard,
  ],
  controllers: [
    AdminAuthController,
    AdminAnalyticsController,
    AdminRoomsController,
    AdminLogsController,
    AdminSecurityController,
    AdminSettingsController,
  ],
  exports: [
    AdminAuthService,
    AnalyticsService,
    SystemMonitoringService,
    AdminAuditService,
    AdminSettingsService,
    AdminAuthGuard,
    AdminRolesGuard,
  ],
})
export class AdminModule {}
