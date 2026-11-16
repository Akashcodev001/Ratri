import { IsBoolean, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class UpdateSettingsDto {
  @IsString()
  @IsOptional()
  siteName?: string;

  @IsBoolean()
  @IsOptional()
  maintenanceMode?: boolean;

  @IsBoolean()
  @IsOptional()
  allowGuestCreation?: boolean;

  @IsNumber()
  @IsOptional()
  @Min(5)
  @Max(1440)
  sessionDurationMinutes?: number;

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(168)
  maxRoomDurationHours?: number;

  @IsNumber()
  @IsOptional()
  @Min(10)
  @Max(1000)
  rateLimitMaxRequestsPerMin?: number;

  @IsNumber()
  @IsOptional()
  @Min(50)
  @Max(2000)
  maxVideoFileSizeMB?: number;

  @IsNumber()
  @IsOptional()
  @Min(7)
  @Max(365)
  logRetentionDays?: number;
}
