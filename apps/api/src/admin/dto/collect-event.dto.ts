import { IsBoolean, IsIn, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CollectEventDto {
  @IsString()
  @IsNotEmpty()
  eventType: string;

  @IsString()
  @IsOptional()
  feature?: string;

  @IsString()
  @IsOptional()
  path?: string;

  @IsOptional()
  @IsIn(['authenticated', 'guest', 'anonymous'])
  actorType?: 'authenticated' | 'guest' | 'anonymous';

  @IsBoolean()
  @IsOptional()
  success?: boolean;

  @IsNumber()
  @IsOptional()
  durationMs?: number;

  @IsOptional()
  metadata?: Record<string, any>;
}
