import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { AdminRole } from '@ratri/types';

export type AdminUserDocument = AdminUser & Document;

@Schema({ timestamps: true })
export class AdminUser {
  @Prop({ required: true, unique: true, lowercase: true, trim: true, index: true })
  email: string;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({
    required: true,
    enum: ['SUPER_ADMIN', 'ADMIN', 'SUPPORT', 'ANALYST', 'READ_ONLY'],
    default: 'ADMIN',
  })
  role: AdminRole;

  @Prop({ required: true })
  passwordHash: string;

  @Prop({ required: true })
  salt: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: 0 })
  failedLoginAttempts: number;

  @Prop({ type: Date, required: false })
  lockoutUntil?: Date;

  @Prop({ type: Date, required: false })
  lastLoginAt?: Date;

  @Prop({ required: false })
  currentSessionId?: string;
}

export const AdminUserSchema = SchemaFactory.createForClass(AdminUser);
AdminUserSchema.index({ email: 1 });
