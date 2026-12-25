import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { RoomMode, Participant, GameSession, GameId } from '@ratri/types';
import { GameEngine } from './game-engine';
import { AuthService } from '../auth/auth.service';
import { RoomsService } from './rooms.service';
import { MediaService } from '../media/media.service';

interface ServerRoomState {
  roomCode: string;
  mode: RoomMode;
  previousMode: RoomMode;
  videoUrl: string;
  videoId?: string;
  isPlaying: boolean;
  currentTime: number;
  lastUpdated: number;
  activePresenterSocketId?: string;
  activePresenterName?: string;
  gameSession?: GameSession;
  gameTimerInterval?: any;
}

const isWebSocketOriginAllowed = (origin: string | undefined): boolean => {
  if (!origin) return true;
  const originLower = origin.toLowerCase();

  // 1. Local development
  if (
    originLower.startsWith('http://localhost:') ||
    originLower.startsWith('http://127.0.0.1:') ||
    originLower.startsWith('https://localhost:') ||
    originLower.startsWith('https://127.0.0.1:')
  ) {
    return true;
  }

  // 2. Custom environment variable (exact domains or wildcards like *.vercel.app)
  if (process.env.CLIENT_ORIGIN) {
    const envOrigins = process.env.CLIENT_ORIGIN.split(',').map(o => o.trim().toLowerCase());
    for (const pattern of envOrigins) {
      if (pattern === originLower) return true;
      if (pattern.startsWith('*.')) {
        const suffix = pattern.slice(1);
        if (originLower.endsWith(suffix)) return true;
      }
    }
  }

  return false;
};

@WebSocketGateway({
  cors: {
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      if (isWebSocketOriginAllowed(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    credentials: true,
  },
  transports: ['polling', 'websocket'],
  pingInterval: 10000,
  pingTimeout: 5000,
  maxHttpBufferSize: 1e6, // 1MB payload ceiling against buffer exhaustion DoS
})
export class RoomsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private logger = new Logger('RoomsGateway');
  private roomParticipants = new Map<string, Map<string, Participant>>();
  private roomStates = new Map<string, ServerRoomState>();
  private chillQueue: { socketId: string; displayName: string; topic: string }[] = [];
  private emptyRoomTimers = new Map<string, NodeJS.Timeout>();
  private roomHostMemberIds = new Map<string, string>(); // roomCode -> hostMemberId
  private clientMemberIds = new Map<string, string>(); // socketId -> memberId
  private roomMemberHistory = new Map<string, Map<string, { name: string; isHost: boolean }>>(); // roomCode -> memberId -> { name, isHost }
  private chillQueueCooldowns = new Map<string, number>(); // socketId -> timestamp
  private offerRateLimits = new Map<string, { count: number; resetAt: number }>();
  private answerRateLimits = new Map<string, { count: number; resetAt: number }>();
  private iceRateLimits = new Map<string, { count: number; resetAt: number }>();

  private checkSignalingRateLimit(
    tracker: Map<string, { count: number; resetAt: number }>,
    socketId: string,
    maxAllowed: number,
    windowMs: number = 5000
  ): boolean {
    const now = Date.now();
    const entry = tracker.get(socketId);
    if (!entry || now > entry.resetAt) {
      tracker.set(socketId, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (entry.count >= maxAllowed) {
      return false; // Rate limit exceeded
    }
    entry.count++;
    return true;
  }

  private parseStrictBoolean(val: any): boolean | null {
    if (typeof val === 'boolean') return val;
    if (val === 'true') return true;
    if (val === 'false') return false;
    return null;
  }

  private generateGuestName(participantsMap: Map<string, Participant>): string {
    const existingNames = new Set(Array.from(participantsMap.values()).map(p => p.name));
    let num = 2;
    while (existingNames.has(`Guest ${num}`)) {
      num++;
    }
    return `Guest ${num}`;
  }

  constructor(
    private readonly authService: AuthService,
    private readonly roomsService: RoomsService,
    private readonly mediaService: MediaService,
  ) {}

  afterInit() {
    this.roomsService.setLiveStateProvider({
      getMetrics: () => ({
        activeUsers: Array.from(this.roomParticipants.values()).reduce((sum, m) => sum + m.size, 0),
        connectedSockets: this.server?.sockets?.sockets?.size ?? (this.server?.engine?.clientsCount || 0),
        activeRooms: Array.from(this.roomParticipants.entries()).filter(([_, m]) => m.size > 0).length,
      }),
      getRoomParticipants: (code: string) => {
        const map = this.roomParticipants.get(code.toUpperCase());
        return map ? Array.from(map.values()) : [];
      },
      getAllActiveRooms: () => {
        const list: Array<{ code: string; participants: any[]; mode: string; activePresenter?: string }> = [];
        for (const [code, pMap] of this.roomParticipants.entries()) {
          if (pMap.size > 0) {
            const state = this.roomStates.get(code);
            list.push({
              code,
              participants: Array.from(pMap.values()),
              mode: state?.mode || 'VC',
              activePresenter: state?.activePresenterName,
            });
          }
        }
        return list;
      },
    });
  }

  async handleConnection(client: Socket) {
    const transport = (client.conn as any)?.transport?.name || 'unknown';
    const origin = client.handshake.headers?.origin || client.handshake.headers?.host || 'unknown';
    const rawToken = client.handshake.auth?.token || client.handshake.headers?.authorization;
    if (rawToken) {
      const token = typeof rawToken === 'string' && rawToken.startsWith('Bearer ') ? rawToken.slice(7) : rawToken;
      const userPayload = await this.authService.verifyToken(token as string);
      if (userPayload) {
        client.data.user = userPayload;
        this.logger.log(`Client authenticated: ${client.id} [transport: ${transport}, origin: ${origin}] (Member: ${userPayload.mid}, Room: ${userPayload.rid})`);
        return;
      }
    }
    this.logger.log(`Client connected (Guest/Unauthenticated): ${client.id} [transport: ${transport}, origin: ${origin}]`);
  }

  handleDisconnect(client: Socket) {
    const reason = (client as any).disconnectReason || 'unknown';
    this.logger.log(`Client disconnected: ${client.id} [reason: ${reason}]`);
    this.leaveAllRooms(client);
  }

  private sanitizeString(val: any, maxLen: number = 100): string {
    if (typeof val !== 'string') return '';
    return val
      .replace(/<[^>]*>/g, '') // Strip HTML tags
      .replace(/[\u0000-\u001F\u007F-\u009F]/g, '') // Strip control characters
      .trim()
      .slice(0, maxLen);
  }

  private getClientRoomCode(client: Socket): string | null {
    if (!this.isSessionActiveAndValid(client)) {
      return null;
    }
    for (const [code, participantsMap] of this.roomParticipants.entries()) {
      if (participantsMap.has(client.id)) {
        return code;
      }
    }
    return null;
  }

  private isSessionActiveAndValid(client: Socket): boolean {
    const user = client.data?.user;
    if (!user) return true; // Unauthenticated guest actions are governed by room membership

    // 1. Check if token expired during active socket connection
    if (user.exp && Date.now() >= user.exp * 1000) {
      this.logger.warn(`Active socket session expired for socket ${client.id} (Member: ${user.mid})`);
      client.emit('session_expired', { message: 'Session token has expired. Please refresh your session.' });
      return false;
    }

    // 2. Check if session was revoked
    if (user.sid && this.authService.isSessionRevoked(user.sid)) {
      this.logger.warn(`Revoked session attempt on socket ${client.id} (Session: ${user.sid})`);
      client.emit('session_revoked', { message: 'Session has been revoked.' });
      return false;
    }

    return true;
  }

  private isRoomMember(client: Socket, roomCode: string): boolean {
    if (!this.isSessionActiveAndValid(client)) return false;
    const code = this.sanitizeString(roomCode, 20).toUpperCase();
    if (!code) return false;
    const participantsMap = this.roomParticipants.get(code);
    return !!participantsMap?.has(client.id);
  }

  private isHost(client: Socket, roomCode: string): boolean {
    if (!this.isSessionActiveAndValid(client)) return false;
    const code = this.sanitizeString(roomCode, 20).toUpperCase();
    if (!code) return false;
    const participantsMap = this.roomParticipants.get(code);
    const participant = participantsMap?.get(client.id);
    return participant?.isHost === true;
  }

  private getOrCreateRoomState(code: string): ServerRoomState {
    const safeCode = this.sanitizeString(code, 20).toUpperCase();
    if (!this.roomStates.has(safeCode)) {
      this.roomStates.set(safeCode, {
        roomCode: safeCode,
        mode: 'VC',
        previousMode: 'VC',
        videoUrl: '',
        isPlaying: false,
        currentTime: 0,
        lastUpdated: Date.now(),
      });
    }
    return this.roomStates.get(safeCode)!;
  }

  private broadcastRoomMode(code: string) {
    const safeCode = this.sanitizeString(code, 20).toUpperCase();
    const state = this.getOrCreateRoomState(safeCode);
    this.server.to(safeCode).emit('room_mode_changed', {
      roomCode: safeCode,
      mode: state.mode,
      previousMode: state.previousMode,
      videoUrl: state.videoUrl,
      videoId: state.videoId,
      isPlaying: state.isPlaying,
      currentTime: state.currentTime,
      activePresenterSocketId: state.activePresenterSocketId,
      activePresenterName: state.activePresenterName,
      activeGame: state.gameSession,
    });
  }

  @SubscribeMessage('join_room')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomCode?: string; username?: string; name?: string; memberId?: string }
  ) {
    const rawCode = data?.roomCode || '';
    const code = this.sanitizeString(rawCode, 20).toUpperCase();
    if (!code) {
      return { success: false, error: 'INVALID_ROOM_CODE' };
    }

    if (!this.isSessionActiveAndValid(client)) {
      client.emit('room_error', {
        code: 'SESSION_EXPIRED_OR_REVOKED',
        message: 'Your authenticated session has expired or been revoked. Please refresh or rejoin.',
      });
      return {
        success: false,
        error: 'SESSION_EXPIRED_OR_REVOKED',
        message: 'Your authenticated session has expired or been revoked.',
      };
    }

    // If socket has verified JWT session from handshake, prioritize verified memberId to prevent spoofing
    const verifiedMid = client.data.user?.mid;
    const rawMemberId = verifiedMid || data?.memberId || '';
    const memberId = this.sanitizeString(rawMemberId, 64) || client.id;
    this.clientMemberIds.set(client.id, memberId);

    let validatedRoom: any = null;
    const isChill = code.startsWith('CHILL');
    if (!isChill) {
      try {
        validatedRoom = await this.roomsService.validateAndJoinRoom(code);
      } catch (err: any) {
        this.logger.warn(`Join room rejected for ${code}: ${err?.message}`);
        client.emit('room_error', {
          code: 'ROOM_EXPIRED_OR_NOT_FOUND',
          message: 'Room expired or does not exist.',
        });
        return {
          success: false,
          error: 'ROOM_EXPIRED_OR_NOT_FOUND',
          message: 'Room expired or does not exist.',
        };
      }
    }

    // Cancel active empty grace timer on rejoin
    if (this.emptyRoomTimers.has(code)) {
      clearTimeout(this.emptyRoomTimers.get(code)!);
      this.emptyRoomTimers.delete(code);
      this.logger.log(`Cancelled empty grace period for room ${code} on participant rejoin`);
    }

    const rawName = data?.name || data?.username || '';
    const sanitizedName = this.sanitizeString(rawName, 24);

    client.join(code);

    if (!this.roomParticipants.has(code)) {
      this.roomParticipants.set(code, new Map());
    }

    const participantsMap = this.roomParticipants.get(code)!;

    // Check if room host is known from DB or memory
    if (validatedRoom?.hostMemberId && !this.roomHostMemberIds.has(code)) {
      this.roomHostMemberIds.set(code, validatedRoom.hostMemberId);
    }

    // If room has no host yet (first joiner), assign this member as host
    if (!this.roomHostMemberIds.has(code)) {
      this.roomHostMemberIds.set(code, memberId);
      if (!isChill) {
        this.roomsService.setRoomHost(code, memberId).catch(err => {
          this.logger.warn(`Failed to persist room host: ${err?.message}`);
        });
      }
    }

    const isHost = (this.roomHostMemberIds.get(code) === memberId);

    if (!this.roomMemberHistory.has(code)) {
      this.roomMemberHistory.set(code, new Map());
    }
    const historyMap = this.roomMemberHistory.get(code)!;
    const previousHistory = historyMap.get(memberId);

    const participantName =
      sanitizedName ||
      (isHost ? 'Host' : (previousHistory?.name || this.generateGuestName(participantsMap)));

    historyMap.set(memberId, { name: participantName, isHost });

    const participant: Participant = {
      id: client.id,
      socketId: client.id,
      name: participantName,
      isHost,
      micOn: !isChill,
      videoOn: false,
      isScreenSharing: false,
    };

    participantsMap.set(client.id, participant);

    this.logger.log(`User ${participant.name} (${client.id}, isHost: ${isHost}) joined room ${code}`);

    const participantsList = Array.from(participantsMap.values());
    this.server.to(code).emit('room_participants', participantsList);
    client.to(code).emit('user_joined', participant);

    // Send current room state to joining client
    const state = this.getOrCreateRoomState(code);
    if (state.mode === 'SCREEN_SHARE') {
      const presenterExists = state.activePresenterSocketId && participantsMap.has(state.activePresenterSocketId);
      const presenter = state.activePresenterSocketId ? participantsMap.get(state.activePresenterSocketId) : null;
      if (!presenterExists || !presenter?.isScreenSharing) {
        state.mode = 'VC';
        state.previousMode = 'VC';
        delete state.activePresenterSocketId;
        delete state.activePresenterName;
      }
    }
    client.emit('sync_video_state', {
      videoUrl: state.videoUrl,
      isPlaying: state.isPlaying,
      currentTime: state.currentTime,
    });
    client.emit('room_mode_changed', {
      roomCode: code,
      mode: state.mode,
      previousMode: state.previousMode,
      videoUrl: state.videoUrl,
      videoId: state.videoId,
      isPlaying: state.isPlaying,
      currentTime: state.currentTime,
      activePresenterSocketId: state.activePresenterSocketId,
      activePresenterName: state.activePresenterName,
      activeGame: state.gameSession,
    });

    // Send persistent chat history to joining/reconnecting client
    let history: any[] = [];
    try {
      history = await this.roomsService.getChatHistory(code, 50);
      client.emit('chat_history', { roomCode: code, messages: history });
    } catch (err: any) {
      this.logger.warn(`Failed to load chat history for ${code}: ${err?.message}`);
    }

    return { success: true, participant, participants: participantsList, messages: history };
  }

  @SubscribeMessage('change_room_mode')
  handleChangeRoomMode(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomCode: string; mode: RoomMode }
  ) {
    const code = this.sanitizeString(data?.roomCode, 20).toUpperCase();
    if (!this.isHost(client, code)) {
      this.logger.warn(`Unauthorized change_room_mode attempt by socket ${client.id} in room ${code}`);
      return;
    }

    const state = this.getOrCreateRoomState(code);

    if (state.mode !== data.mode) {
      state.previousMode = state.mode;
      state.mode = data.mode;
      this.logger.log(`Room ${code} mode changed to ${data.mode}`);
      this.broadcastRoomMode(code);
    }
  }

  @SubscribeMessage('stop_media')
  handleStopMedia(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomCode: string }
  ) {
    const code = this.sanitizeString(data?.roomCode, 20).toUpperCase();
    if (!this.isRoomMember(client, code)) {
      return;
    }

    const state = this.getOrCreateRoomState(code);

    this.logger.log(`Stopping active media in room ${code}. Mode was ${state.mode}`);

    if (state.gameTimerInterval) {
      clearInterval(state.gameTimerInterval);
      state.gameTimerInterval = undefined;
    }

    state.videoUrl = '';
    delete state.videoId;
    state.isPlaying = false;
    state.currentTime = 0;
    delete state.activePresenterSocketId;
    delete state.activePresenterName;
    delete state.gameSession;

    // Transition back to previousMode or VC
    const targetMode: RoomMode = (state.previousMode && state.previousMode !== state.mode) ? state.previousMode : 'VC';
    state.previousMode = state.mode;
    state.mode = targetMode;

    this.broadcastRoomMode(code);
    this.server.to(code).emit('media_stopped', { roomCode: code });
  }

  @SubscribeMessage('send_message')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomCode: string; text: string }
  ) {
    const code = this.sanitizeString(data?.roomCode, 20).toUpperCase();
    if (!this.isRoomMember(client, code)) {
      return;
    }

    const sanitizedText = this.sanitizeString(data?.text, 1000);
    if (!sanitizedText) return;

    const participantsMap = this.roomParticipants.get(code);
    const sender = participantsMap?.get(client.id);
    const memberId = this.clientMemberIds.get(client.id) || client.id;
    const senderName = sender ? sender.name : 'Guest';

    let messagePayload: { id: string; sender: string; senderId?: string; text: string; time: string; timestamp: number };
    try {
      messagePayload = await this.roomsService.saveMessage({
        roomCode: code,
        senderMemberId: memberId,
        senderName,
        senderId: client.id,
        text: sanitizedText,
      });
    } catch (err: any) {
      this.logger.error(`Failed to persist message for room ${code}: ${err?.message}`);
      const now = new Date();
      messagePayload = {
        id: Date.now().toString(),
        sender: senderName,
        senderId: client.id,
        text: sanitizedText,
        time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        timestamp: now.getTime(),
      };
    }

    this.server.to(code).emit('new_message', messagePayload);
  }

  @SubscribeMessage('get_chat_history')
  async handleGetChatHistory(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomCode: string; limit?: number }
  ) {
    const code = this.sanitizeString(data?.roomCode, 20).toUpperCase();
    if (!this.isRoomMember(client, code)) {
      return { success: false, error: 'UNAUTHORIZED_OR_NOT_MEMBER' };
    }

    const limit = typeof data?.limit === 'number' ? data.limit : 50;
    const messages = await this.roomsService.getChatHistory(code, limit);
    return { success: true, roomCode: code, messages };
  }

  @SubscribeMessage('update_media_state')
  handleMediaState(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomCode: string; micOn: boolean; videoOn: boolean; isScreenSharing?: boolean }
  ) {
    const code = this.sanitizeString(data?.roomCode, 20).toUpperCase();
    if (!this.isRoomMember(client, code)) {
      return;
    }

    const participantsMap = this.roomParticipants.get(code);
    const participant = participantsMap?.get(client.id);

    if (participant) {
      const mic = this.parseStrictBoolean(data?.micOn);
      if (mic !== null) participant.micOn = mic;

      const video = this.parseStrictBoolean(data?.videoOn);
      if (video !== null) participant.videoOn = video;

      const screen = this.parseStrictBoolean(data?.isScreenSharing);
      if (screen !== null) {
        participant.isScreenSharing = screen;
        const state = this.roomStates.get(code);
        if (state && !screen && state.activePresenterSocketId === client.id) {
          state.mode = 'VC';
          state.previousMode = 'VC';
          delete state.activePresenterSocketId;
          delete state.activePresenterName;
          this.broadcastRoomMode(code);
          this.server.to(code).emit('remote_screen_status', {
            senderSocketId: client.id,
            isSharing: false,
          });
        }
      }

      const participantsList = Array.from(participantsMap!.values());
      this.server.to(code).emit('room_participants', participantsList);
    }
  }

  /* --- WebRTC Signaling Relays with Cross-Room Prevention & Payload Validation --- */

  @SubscribeMessage('request_media_token')
  async handleRequestMediaToken(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomCode: string; memberId?: string; name?: string }
  ) {
    const code = this.sanitizeString(data?.roomCode, 20).toUpperCase();
    if (!this.isRoomMember(client, code)) {
      return { success: false, error: 'NOT_IN_ROOM' };
    }
    const participantsMap = this.roomParticipants.get(code);
    const participant = participantsMap?.get(client.id);
    const memberId = participant?.id || data?.memberId || client.id;
    const name = participant?.name || data?.name || 'Participant';
    const isHost = Boolean(participant?.isHost);

    const session = await this.mediaService.generateMediaSession(code, memberId, name, isHost);
    return { success: true, ...session };
  }

  @SubscribeMessage('webrtc_offer')
  handleOffer(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { targetSocketId: string; offer: any; isScreenShare?: boolean }
  ) {
    if (!this.isSessionActiveAndValid(client)) return;
    // Scale rate-limit to 50 offers per 5-second window to accommodate 10-peer negotiation bursts
    if (!this.checkSignalingRateLimit(this.offerRateLimits, client.id, 50)) {
      this.logger.warn(`WebRTC offer rate limit exceeded for socket ${client.id}`);
      client.emit('signaling_rate_limited', { type: 'offer', retryAfterMs: 1000 });
      return;
    }

    const senderRoomCode = this.getClientRoomCode(client);
    if (!senderRoomCode) return;

    const targetId = typeof data?.targetSocketId === 'string' ? data.targetSocketId : '';
    if (!targetId || targetId === client.id) return;

    const roomMembers = this.roomParticipants.get(senderRoomCode);
    if (!roomMembers || !roomMembers.has(targetId)) {
      this.logger.warn(`WebRTC offer blocked: socket ${client.id} attempted signaling to target ${targetId} outside room ${senderRoomCode}`);
      return;
    }

    if (!data?.offer || typeof data.offer !== 'object') return;
    if (data.offer.type !== 'offer' || typeof data.offer.sdp !== 'string') {
      this.logger.warn(`WebRTC offer blocked: invalid SDP structure from socket ${client.id}`);
      return;
    }
    try {
      const str = JSON.stringify(data.offer);
      if (Buffer.byteLength(str, 'utf8') > 65536) {
        this.logger.warn(`WebRTC offer blocked: payload exceeded 64KB UTF-8 byte limit from socket ${client.id}`);
        return; // 64KB SDP guard
      }
    } catch {
      return;
    }

    const isScreen = this.parseStrictBoolean(data?.isScreenShare) ?? false;

    this.server.to(targetId).emit('webrtc_offer', {
      senderSocketId: client.id,
      offer: data.offer,
      isScreenShare: isScreen,
      screenTrackId: typeof (data as any)?.screenTrackId === 'string' ? this.sanitizeString((data as any).screenTrackId, 100) : undefined,
      screenStreamId: typeof (data as any)?.screenStreamId === 'string' ? this.sanitizeString((data as any).screenStreamId, 100) : undefined,
      screenMid: typeof (data as any)?.screenMid === 'string' ? this.sanitizeString((data as any).screenMid, 50) : undefined,
    });
  }

  @SubscribeMessage('webrtc_answer')
  handleAnswer(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { targetSocketId: string; answer: any }
  ) {
    if (!this.isSessionActiveAndValid(client)) return;
    // Scale rate-limit to 50 answers per 5-second window to accommodate 10-peer negotiation bursts
    if (!this.checkSignalingRateLimit(this.answerRateLimits, client.id, 50)) {
      this.logger.warn(`WebRTC answer rate limit exceeded for socket ${client.id}`);
      client.emit('signaling_rate_limited', { type: 'answer', retryAfterMs: 1000 });
      return;
    }

    const senderRoomCode = this.getClientRoomCode(client);
    if (!senderRoomCode) return;

    const targetId = typeof data?.targetSocketId === 'string' ? data.targetSocketId : '';
    if (!targetId || targetId === client.id) return;

    const roomMembers = this.roomParticipants.get(senderRoomCode);
    if (!roomMembers || !roomMembers.has(targetId)) {
      this.logger.warn(`WebRTC answer blocked: socket ${client.id} attempted signaling to target ${targetId} outside room ${senderRoomCode}`);
      return;
    }

    if (!data?.answer || typeof data.answer !== 'object') return;
    if (data.answer.type !== 'answer' || typeof data.answer.sdp !== 'string') {
      this.logger.warn(`WebRTC answer blocked: invalid SDP structure from socket ${client.id}`);
      return;
    }
    try {
      const str = JSON.stringify(data.answer);
      if (Buffer.byteLength(str, 'utf8') > 65536) {
        this.logger.warn(`WebRTC answer blocked: payload exceeded 64KB UTF-8 byte limit from socket ${client.id}`);
        return; // 64KB SDP guard
      }
    } catch {
      return;
    }

    this.server.to(targetId).emit('webrtc_answer', {
      senderSocketId: client.id,
      answer: data.answer,
    });
  }

  @SubscribeMessage('webrtc_ice_candidate')
  handleIceCandidate(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { targetSocketId: string; candidate: any }
  ) {
    if (!this.isSessionActiveAndValid(client)) return;
    if (!this.checkSignalingRateLimit(this.iceRateLimits, client.id, 100)) {
      this.logger.warn(`WebRTC ICE rate limit exceeded for socket ${client.id}`);
      return;
    }

    const senderRoomCode = this.getClientRoomCode(client);
    if (!senderRoomCode) return;

    const targetId = typeof data?.targetSocketId === 'string' ? data.targetSocketId : '';
    if (!targetId || targetId === client.id) return;

    const roomMembers = this.roomParticipants.get(senderRoomCode);
    if (!roomMembers || !roomMembers.has(targetId)) {
      return;
    }

    if (!data?.candidate || typeof data.candidate !== 'object') return;
    if (data.candidate.candidate !== undefined && typeof data.candidate.candidate !== 'string' && data.candidate.candidate !== null) {
      this.logger.warn(`WebRTC candidate blocked: invalid candidate field from socket ${client.id}`);
      return;
    }
    try {
      const str = JSON.stringify(data.candidate);
      if (Buffer.byteLength(str, 'utf8') > 8192) {
        this.logger.warn(`WebRTC candidate blocked: payload exceeded 8KB UTF-8 byte limit from socket ${client.id}`);
        return; // 8KB ICE candidate guard
      }
    } catch {
      return;
    }

    this.server.to(targetId).emit('webrtc_ice_candidate', {
      senderSocketId: client.id,
      candidate: data.candidate,
    });
  }

  @SubscribeMessage('broadcast_screen_status')
  handleBroadcastScreenStatus(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomCode: string; isSharing: boolean }
  ) {
    const code = this.sanitizeString(data?.roomCode, 20).toUpperCase();
    if (!this.isRoomMember(client, code)) {
      return;
    }

    const isSharing = this.parseStrictBoolean(data?.isSharing);
    if (isSharing === null) return;

    const state = this.getOrCreateRoomState(code);
    const participantsMap = this.roomParticipants.get(code);
    const presenter = participantsMap?.get(client.id);

    if (isSharing) {
      state.previousMode = state.mode !== 'SCREEN_SHARE' ? state.mode : 'VC';
      state.mode = 'SCREEN_SHARE';
      state.activePresenterSocketId = client.id;
      state.activePresenterName = presenter?.name || 'Participant';
    } else {
      state.mode = 'VC';
      state.previousMode = 'VC';
      delete state.activePresenterSocketId;
      delete state.activePresenterName;
    }

    this.broadcastRoomMode(code);
    client.to(code).emit('remote_screen_status', {
      senderSocketId: client.id,
      isSharing,
      streamId: typeof (data as any)?.streamId === 'string' ? this.sanitizeString((data as any).streamId, 100) : undefined,
      trackId: typeof (data as any)?.trackId === 'string' ? this.sanitizeString((data as any).trackId, 100) : undefined,
      screenMid: typeof (data as any)?.screenMid === 'string' ? this.sanitizeString((data as any).screenMid, 50) : undefined,
    });
  }

  @SubscribeMessage('send_reaction')
  handleSendReaction(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomCode: string; emoji: string }
  ) {
    const code = this.sanitizeString(data?.roomCode, 20).toUpperCase();
    if (!this.isRoomMember(client, code)) {
      return;
    }

    const cleanEmoji = this.sanitizeString(data?.emoji, 16);
    if (!cleanEmoji) return;

    this.server.to(code).emit('new_reaction', {
      id: Date.now().toString() + Math.random(),
      emoji: cleanEmoji,
      senderId: client.id,
    });
  }

  @SubscribeMessage('sync_video')
  handleSyncVideo(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomCode: string; videoUrl: string; videoId?: string }
  ) {
    const code = this.sanitizeString(data?.roomCode, 20).toUpperCase();
    if (!this.isRoomMember(client, code)) {
      return;
    }

    const cleanVideoUrl = this.sanitizeString(data?.videoUrl, 500);
    const cleanVideoId = this.sanitizeString(data?.videoId, 100);

    const state = this.getOrCreateRoomState(code);

    state.previousMode = state.mode;
    state.mode = 'WATCH';
    state.videoUrl = cleanVideoUrl;
    state.videoId = cleanVideoId;
    state.currentTime = 0;
    state.isPlaying = true;
    state.lastUpdated = Date.now();

    this.broadcastRoomMode(code);
    this.server.to(code).emit('sync_video', {
      videoUrl: cleanVideoUrl,
      videoId: cleanVideoId,
      senderId: client.id,
    });
  }

  @SubscribeMessage('sync_player_action')
  handleSyncPlayerAction(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomCode: string; action: 'play' | 'pause' | 'seek'; currentTime?: number }
  ) {
    const code = this.sanitizeString(data?.roomCode, 20).toUpperCase();
    if (!this.isRoomMember(client, code)) {
      return;
    }

    const state = this.getOrCreateRoomState(code);
    if (state) {
      if (data.action === 'play') {
        state.isPlaying = true;
      } else if (data.action === 'pause') {
        state.isPlaying = false;
      }
      if (typeof data.currentTime === 'number' && !isNaN(data.currentTime)) {
        state.currentTime = Math.max(0, data.currentTime);
      }
      state.lastUpdated = Date.now();
    }

    client.to(code).emit('player_action', {
      action: data.action,
      currentTime: data.currentTime,
      senderId: client.id,
    });
  }

  /* --- Server-Authoritative Game Engine Handlers --- */

  @SubscribeMessage('game_create')
  handleGameCreate(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomCode: string; gameId?: GameId }
  ) {
    const code = this.sanitizeString(data?.roomCode, 20).toUpperCase();
    if (!this.isHost(client, code)) {
      return;
    }

    const state = this.getOrCreateRoomState(code);
    const participantsMap = this.roomParticipants.get(code);
    const host = participantsMap?.get(client.id);

    const selectedGame = data.gameId || 'trivia-clash';
    state.gameSession = GameEngine.createSession(selectedGame, client.id, host?.name || 'Host');
    state.previousMode = state.mode;
    state.mode = 'GAME';

    this.broadcastRoomMode(code);
  }

  @SubscribeMessage('game_join')
  handleGameJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomCode: string }
  ) {
    const code = this.sanitizeString(data?.roomCode, 20).toUpperCase();
    if (!this.isRoomMember(client, code)) {
      return;
    }

    const state = this.getOrCreateRoomState(code);
    const participantsMap = this.roomParticipants.get(code);
    const user = participantsMap?.get(client.id);

    if (state.gameSession && user) {
      GameEngine.addPlayer(state.gameSession, client.id, user.name);
      this.broadcastRoomMode(code);
    }
  }

  @SubscribeMessage('game_start')
  handleGameStart(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomCode: string }
  ) {
    const code = this.sanitizeString(data?.roomCode, 20).toUpperCase();
    if (!this.isHost(client, code)) {
      return;
    }

    const state = this.getOrCreateRoomState(code);

    if (state.gameSession && state.gameSession.status === 'LOBBY') {
      state.gameSession.status = 'IN_PROGRESS';
      this.broadcastRoomMode(code);

      // Start Question Countdown Timer
      if (state.gameTimerInterval) clearInterval(state.gameTimerInterval);

      state.gameTimerInterval = setInterval(() => {
        if (!state.gameSession || state.gameSession.status !== 'IN_PROGRESS') {
          clearInterval(state.gameTimerInterval);
          state.gameTimerInterval = undefined;
          return;
        }

        state.gameSession.timerSeconds -= 1;

        if (state.gameSession.timerSeconds <= 0) {
          const hasMore = GameEngine.advanceNextQuestion(state.gameSession);
          if (!hasMore) {
            clearInterval(state.gameTimerInterval);
            state.gameTimerInterval = undefined;
          }
        }

        this.broadcastRoomMode(code);
      }, 1000);
    }
  }

  @SubscribeMessage('game_submit_answer')
  handleGameSubmitAnswer(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomCode: string; questionIndex: number; optionIndex: number }
  ) {
    const code = this.sanitizeString(data?.roomCode, 20).toUpperCase();
    if (!this.isRoomMember(client, code)) {
      return;
    }

    const state = this.getOrCreateRoomState(code);

    if (state.gameSession && state.gameSession.status === 'IN_PROGRESS') {
      const result = GameEngine.processAnswer(
        state.gameSession,
        client.id,
        data.questionIndex,
        data.optionIndex
      );

      this.server.to(code).emit('game_answer_result', {
        socketId: client.id,
        isCorrect: result.isCorrect,
        pointsAwarded: result.pointsAwarded,
      });

      this.broadcastRoomMode(code);
    }
  }

  /* --- Server-Authoritative Random Chill Matchmaking Handlers --- */

  @SubscribeMessage('join_chill_queue')
  handleJoinChillQueue(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { displayName: string; topic: string }
  ) {
    if (!this.isSessionActiveAndValid(client)) {
      client.emit('room_error', {
        code: 'SESSION_EXPIRED_OR_REVOKED',
        message: 'Your authenticated session has expired or been revoked.',
      });
      return;
    }

    const now = Date.now();
    const lastAttempt = this.chillQueueCooldowns.get(client.id) || 0;
    if (now - lastAttempt < 1000) {
      return; // 1s flood guard
    }
    this.chillQueueCooldowns.set(client.id, now);

    const displayName = this.sanitizeString(data?.displayName, 24) || `ChillUser_${client.id.substring(0, 4)}`;
    const topic = this.sanitizeString(data?.topic, 40) || 'random';

    // Remove client if already in queue
    this.chillQueue = this.chillQueue.filter(q => q.socketId !== client.id);

    // 1. Check if another user is waiting in queue
    const partnerIndex = this.chillQueue.findIndex(q => q.socketId !== client.id);

    if (partnerIndex !== -1) {
      const partner = this.chillQueue.splice(partnerIndex, 1)[0];
      const matchedRoomCode = `CHILL-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

      // Initialize room state as CHILL
      const state = this.getOrCreateRoomState(matchedRoomCode);
      state.mode = 'CHILL';

      this.server.to(partner.socketId).emit('chill_matched', {
        roomCode: matchedRoomCode,
        partnerName: displayName,
        topic,
      });

      client.emit('chill_matched', {
        roomCode: matchedRoomCode,
        partnerName: partner.displayName,
        topic,
      });
      return;
    }

    // 2. Check if an active CHILL room exists with 1 waiting participant
    for (const [code, participantsMap] of this.roomParticipants.entries()) {
      if (code.startsWith('CHILL-') && participantsMap.size === 1 && !participantsMap.has(client.id)) {
        const waitingUser = Array.from(participantsMap.values())[0];
        
        client.emit('chill_matched', {
          roomCode: code,
          partnerName: waitingUser.name,
          topic,
        });

        this.server.to(waitingUser.socketId).emit('chill_matched', {
          roomCode: code,
          partnerName: displayName,
          topic,
        });
        return;
      }
    }

    // 3. Otherwise assign a room code, add to queue, and send chill_waiting
    const roomCode = `CHILL-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    this.chillQueue.push({
      socketId: client.id,
      displayName,
      topic,
    });
    client.emit('chill_waiting', { status: 'SEARCHING', roomCode });
  }

  @SubscribeMessage('leave_chill_queue')
  handleLeaveChillQueue(@ConnectedSocket() client: Socket) {
    this.chillQueue = this.chillQueue.filter(q => q.socketId !== client.id);
  }

  @SubscribeMessage('leave_room')
  handleLeaveRoom(@ConnectedSocket() client: Socket) {
    this.leaveAllRooms(client);
  }

  private leaveAllRooms(client: Socket) {
    this.chillQueue = this.chillQueue.filter(q => q.socketId !== client.id);
    this.chillQueueCooldowns.delete(client.id);
    this.offerRateLimits.delete(client.id);
    this.answerRateLimits.delete(client.id);
    this.iceRateLimits.delete(client.id);
    for (const [code, participantsMap] of this.roomParticipants.entries()) {
      if (participantsMap.has(client.id)) {
        const participant = participantsMap.get(client.id);
        participantsMap.delete(client.id);

        const state = this.roomStates.get(code);
        if (state?.gameSession) {
          GameEngine.removePlayer(state.gameSession, client.id);
        }

        if (state && state.activePresenterSocketId === client.id) {
          this.logger.log(`Active presenter ${client.id} disconnected from room ${code}. Resetting mode to VC.`);
          state.mode = 'VC';
          state.previousMode = 'VC';
          delete state.activePresenterSocketId;
          delete state.activePresenterName;
          this.broadcastRoomMode(code);
          this.server.to(code).emit('remote_screen_status', {
            senderSocketId: client.id,
            isSharing: false,
          });
        }

        const participantsList = Array.from(participantsMap.values());
        this.server.to(code).emit('room_participants', participantsList);
        this.server.to(code).emit('user_left', { id: client.id, name: participant?.name });

        if (participantsMap.size === 0) {
          if (state?.gameTimerInterval) {
            clearInterval(state.gameTimerInterval);
          }
          this.roomParticipants.delete(code);
          this.roomStates.delete(code);

          // Mark room empty in DB and start 5-minute grace period
          if (!code.startsWith('CHILL')) {
            const graceMs = this.roomsService.getEmptyGracePeriodMs();
            this.roomsService.markRoomEmpty(code, graceMs).catch((err: any) => {
              this.logger.error(`Failed to mark room ${code} empty: ${err?.message}`);
            });

            if (this.emptyRoomTimers.has(code)) {
              clearTimeout(this.emptyRoomTimers.get(code)!);
            }

            const timer = setTimeout(async () => {
              this.emptyRoomTimers.delete(code);
              const currentParticipants = this.roomParticipants.get(code);
              if (!currentParticipants || currentParticipants.size === 0) {
                await this.roomsService.expireDueRooms().catch((err: any) => {
                  this.logger.error(`Failed to expire due rooms after grace period: ${err?.message}`);
                });
                this.roomHostMemberIds.delete(code);
                this.roomMemberHistory.delete(code);
                this.logger.log(`Room ${code} expired after empty grace period`);
              }
            }, graceMs);

            if (timer.unref) {
              timer.unref();
            }
            this.emptyRoomTimers.set(code, timer);
          }
        } else {
          this.broadcastRoomMode(code);
        }
      }
    }
  }
}
