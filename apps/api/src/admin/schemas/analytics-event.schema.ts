import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type AnalyticsEventDocument = AnalyticsEvent & Document;

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class AnalyticsEvent {
  @Prop({ required: true, index: true })
  eventType: string; // 'page_view' | 'click' | 'feature_used' | 'room_created' | 'room_joined'

  @Prop({ required: false, index: true })
  feature?: string; // 'watch_together' | 'watch_party' | 'screen_share' | 'listen_together' | 'chill'

  @Prop({ required: true, index: true })
  visitorId: string; // Privacy-conscious 1-day or session hash

  @Prop({ required: true, enum: ['authenticated', 'guest', 'anonymous'], default: 'anonymous' })
  actorType: 'authenticated' | 'guest' | 'anonymous';

  @Prop({ default: true })
  success: boolean;

  @Prop({ default: 0 })
  durationMs: number;

  @Prop({ required: false })
  path?: string;

  @Prop({ type: MongooseSchema.Types.Mixed, default: {} })
  metadata: Record<string, any>;
}

export const AnalyticsEventSchema = SchemaFactory.createForClass(AnalyticsEvent);
// Automatic TTL index to retain analytics data for 90 days
AnalyticsEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });
AnalyticsEventSchema.index({ eventType: 1, createdAt: -1 });
AnalyticsEventSchema.index({ feature: 1, createdAt: -1 });
