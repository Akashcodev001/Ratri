import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type SystemErrorLogDocument = SystemErrorLog & Document;

@Schema({ timestamps: true })
export class SystemErrorLog {
  @Prop({ required: true, enum: ['error', 'warn', 'fatal'], default: 'error' })
  level: 'error' | 'warn' | 'fatal';

  @Prop({ required: true, default: 'api' })
  service: string;

  @Prop({ required: true })
  message: string;

  @Prop({ required: false })
  errorCode?: string;

  @Prop({ required: true, index: true })
  fingerprint: string;

  @Prop({ required: false })
  path?: string;

  @Prop({ required: false })
  method?: string;

  @Prop({ required: false })
  statusCode?: number;

  @Prop({ required: false })
  stackTrace?: string;

  @Prop({ default: 1 })
  occurrences: number;

  @Prop({ type: Date, default: Date.now })
  firstSeenAt: Date;

  @Prop({ type: Date, default: Date.now, index: true })
  lastSeenAt: Date;

  @Prop({ default: false, index: true })
  resolved: boolean;
}

export const SystemErrorLogSchema = SchemaFactory.createForClass(SystemErrorLog);
SystemErrorLogSchema.index({ fingerprint: 1, resolved: 1 });
SystemErrorLogSchema.index({ lastSeenAt: -1 });
