import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type AdminAuditLogDocument = AdminAuditLog & Document;

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class AdminAuditLog {
  @Prop({ required: true, index: true })
  actorAdminId: string;

  @Prop({ required: true })
  actorEmail: string;

  @Prop({ required: true, index: true })
  action: string;

  @Prop({ required: false })
  targetType?: string;

  @Prop({ required: false })
  targetId?: string;

  @Prop({ required: true, enum: ['SUCCESS', 'FAILURE'], default: 'SUCCESS' })
  result: 'SUCCESS' | 'FAILURE';

  @Prop({ required: false })
  ipHash?: string;

  @Prop({ type: MongooseSchema.Types.Mixed, default: {} })
  metadata: Record<string, any>;
}

export const AdminAuditLogSchema = SchemaFactory.createForClass(AdminAuditLog);
AdminAuditLogSchema.index({ createdAt: -1 });
AdminAuditLogSchema.index({ actorEmail: 1, createdAt: -1 });
