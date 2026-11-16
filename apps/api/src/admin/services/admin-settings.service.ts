import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SystemSetting, SystemSettingDocument } from '../schemas/system-setting.schema';
import { AdminSystemSettings } from '@ratri/types';
import { UpdateSettingsDto } from '../dto/update-settings.dto';
import { AdminAuditService } from './admin-audit.service';

@Injectable()
export class AdminSettingsService {
  private readonly logger = new Logger(AdminSettingsService.name);

  constructor(
    @InjectModel(SystemSetting.name) private settingModel: Model<SystemSettingDocument>,
    private auditService: AdminAuditService,
  ) {}

  async getSettings(): Promise<AdminSystemSettings> {
    let setting = await this.settingModel.findOne({ key: 'DEFAULT' }).lean();
    if (!setting) {
      setting = await this.settingModel.create({ key: 'DEFAULT' });
    }
    return {
      siteName: setting.siteName || 'Ratri',
      maintenanceMode: Boolean(setting.maintenanceMode),
      allowGuestCreation: setting.allowGuestCreation !== false,
      sessionDurationMinutes: setting.sessionDurationMinutes || 120,
      maxRoomDurationHours: setting.maxRoomDurationHours || 24,
      emptyRoomGracePeriodSeconds: 300,
      rateLimitMaxRequestsPerMin: setting.rateLimitMaxRequestsPerMin || 120,
      logRetentionDays: setting.logRetentionDays || 90,
      analyticsEnabled: true,
      updatedAt: (setting as any).updatedAt ? (setting as any).updatedAt.toISOString() : new Date().toISOString(),
    };
  }

  async updateSettings(
    dto: UpdateSettingsDto,
    actorEmail: string,
    actorAdminId: string,
    ip?: string,
  ): Promise<AdminSystemSettings> {
    const updated = await this.settingModel.findOneAndUpdate(
      { key: 'DEFAULT' },
      { $set: dto },
      { returnDocument: 'after', upsert: true, lean: true }
    );

    await this.auditService.log({
      actorAdminId,
      actorEmail,
      action: 'UPDATE_SYSTEM_SETTINGS',
      result: 'SUCCESS',
      targetType: 'SYSTEM_SETTINGS',
      ip,
      metadata: dto,
    });

    const safeDoc = updated || (await this.getSettings());

    return {
      siteName: safeDoc.siteName || 'Ratri',
      maintenanceMode: Boolean(safeDoc.maintenanceMode),
      allowGuestCreation: safeDoc.allowGuestCreation !== false,
      sessionDurationMinutes: safeDoc.sessionDurationMinutes || 120,
      maxRoomDurationHours: safeDoc.maxRoomDurationHours || 24,
      emptyRoomGracePeriodSeconds: 300,
      rateLimitMaxRequestsPerMin: safeDoc.rateLimitMaxRequestsPerMin || 120,
      logRetentionDays: safeDoc.logRetentionDays || 90,
      analyticsEnabled: true,
      updatedAt: (safeDoc as any).updatedAt ? (safeDoc as any).updatedAt.toISOString() : new Date().toISOString(),
    };
  }
}
