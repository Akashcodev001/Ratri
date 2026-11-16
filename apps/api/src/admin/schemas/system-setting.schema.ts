import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type SystemSettingDocument = SystemSetting & Document;

@Schema({ timestamps: true })
export class SystemSetting {
  @Prop({ required: true, unique: true, default: 'DEFAULT' })
  key: string;

  @Prop({ default: 'Ratri' })
  siteName: string;

  @Prop({ default: false })
  maintenanceMode: boolean;

  @Prop({ default: true })
  allowGuestCreation: boolean;

  @Prop({ default: 120 })
  sessionDurationMinutes: number;

  @Prop({ default: 24 })
  maxRoomDurationHours: number;

  @Prop({ default: 120 })
  rateLimitMaxRequestsPerMin: number;

  @Prop({ default: 500 })
  maxVideoFileSizeMB: number;

  @Prop({ default: 90 })
  logRetentionDays: number;
}

export const SystemSettingSchema = SchemaFactory.createForClass(SystemSetting);
