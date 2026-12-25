import { IsString, IsNotEmpty, Length, IsOptional, IsBoolean } from 'class-validator';

export class RequestMediaTokenDto {
  @IsString()
  @IsNotEmpty()
  @Length(4, 20)
  roomCode!: string;

  @IsString()
  @IsNotEmpty()
  @Length(1, 64)
  participantId!: string;

  @IsString()
  @IsNotEmpty()
  @Length(1, 64)
  participantName!: string;

  @IsOptional()
  @IsBoolean()
  isHost?: boolean;
}
