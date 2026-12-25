import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AccessToken } from 'livekit-server-sdk';
import * as crypto from 'crypto';

export interface IceServerConfig {
  urls: string | string[];
  username?: string;
  credential?: string;
}

export interface MediaSessionCredentials {
  mode: 'SFU' | 'P2P';
  roomCode: string;
  participantId: string;
  participantName: string;
  livekitUrl?: string;
  livekitToken?: string;
  iceServers: IceServerConfig[];
}

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  constructor(private readonly configService: ConfigService) {}

  public isLiveKitConfigured(): boolean {
    const url = this.configService.get<string>('LIVEKIT_URL');
    const key = this.configService.get<string>('LIVEKIT_API_KEY');
    const secret = this.configService.get<string>('LIVEKIT_API_SECRET');
    return Boolean(url && key && secret && url.trim() && key.trim() && secret.trim());
  }

  public getIceServers(usernamePrefix = 'ratri'): IceServerConfig[] {
    const defaultStun: IceServerConfig[] = [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
    ];

    const coturnSecret = this.configService.get<string>('COTURN_STATIC_AUTH_SECRET');
    const turnUrlsRaw = this.configService.get<string>('TURN_URLS');

    if (coturnSecret && turnUrlsRaw) {
      const ttl = 86400; // 24 hours
      const expiry = Math.floor(Date.now() / 1000) + ttl;
      const username = `${expiry}:${usernamePrefix}`;
      const hmac = crypto.createHmac('sha1', coturnSecret);
      hmac.update(username);
      const credential = hmac.digest('base64');

      const turnUrls = turnUrlsRaw.split(',').map(u => u.trim()).filter(Boolean);
      return [
        ...defaultStun,
        {
          urls: turnUrls,
          username,
          credential,
        },
      ];
    }

    const staticTurnUrl = this.configService.get<string>('STATIC_TURN_URL');
    const staticTurnUser = this.configService.get<string>('STATIC_TURN_USERNAME');
    const staticTurnCred = this.configService.get<string>('STATIC_TURN_CREDENTIAL');

    if (staticTurnUrl && staticTurnUser && staticTurnCred) {
      return [
        ...defaultStun,
        {
          urls: staticTurnUrl.split(',').map(u => u.trim()),
          username: staticTurnUser,
          credential: staticTurnCred,
        },
      ];
    }

    // High-reliability STUN fallback
    return defaultStun;
  }

  public async generateMediaSession(
    roomCode: string,
    participantId: string,
    participantName: string,
    isHost = false
  ): Promise<MediaSessionCredentials> {
    const safeRoomCode = roomCode.trim().toUpperCase();
    const safeParticipantId = participantId.trim();
    const safeName = participantName.trim() || 'Participant';

    if (this.isLiveKitConfigured()) {
      try {
        const apiKey = this.configService.get<string>('LIVEKIT_API_KEY')!;
        const apiSecret = this.configService.get<string>('LIVEKIT_API_SECRET')!;
        const livekitUrl = this.configService.get<string>('LIVEKIT_URL')!;

        const at = new AccessToken(apiKey, apiSecret, {
          identity: safeParticipantId,
          name: safeName,
          ttl: '4h',
          metadata: JSON.stringify({ isHost, roomCode: safeRoomCode }),
        });

        at.addGrant({
          room: safeRoomCode,
          roomJoin: true,
          canPublish: true,
          canSubscribe: true,
          canPublishData: false, // Keep chat / games on Ratri Socket.IO
        });

        const livekitToken = await at.toJwt();

        return {
          mode: 'SFU',
          roomCode: safeRoomCode,
          participantId: safeParticipantId,
          participantName: safeName,
          livekitUrl,
          livekitToken,
          iceServers: this.getIceServers(safeParticipantId),
        };
      } catch (err) {
        this.logger.error('Failed to generate LiveKit access token, falling back to P2P', err);
      }
    }

    // Default or Fallback to Enhanced P2P
    return {
      mode: 'P2P',
      roomCode: safeRoomCode,
      participantId: safeParticipantId,
      participantName: safeName,
      iceServers: this.getIceServers(safeParticipantId),
    };
  }

  public getMediaHealth(): { status: string; sfuAvailable: boolean; turnAvailable: boolean } {
    const sfuAvailable = this.isLiveKitConfigured();
    const turnAvailable = Boolean(
      this.configService.get<string>('COTURN_STATIC_AUTH_SECRET') ||
      this.configService.get<string>('STATIC_TURN_URL')
    );

    return {
      status: 'UP',
      sfuAvailable,
      turnAvailable,
    };
  }
}
