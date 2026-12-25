import { Controller, Post, Get, Body, BadRequestException, HttpCode, HttpStatus } from '@nestjs/common';
import { MediaService, MediaSessionCredentials } from './media.service';
import { RequestMediaTokenDto } from './dto/request-media-token.dto';

@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('token')
  @HttpCode(HttpStatus.OK)
  async getMediaToken(@Body() dto: RequestMediaTokenDto): Promise<MediaSessionCredentials> {
    if (!dto.roomCode || !dto.participantId) {
      throw new BadRequestException('roomCode and participantId are required');
    }

    return this.mediaService.generateMediaSession(
      dto.roomCode,
      dto.participantId,
      dto.participantName,
      Boolean(dto.isHost)
    );
  }

  @Get('health')
  getHealth() {
    return this.mediaService.getMediaHealth();
  }
}
