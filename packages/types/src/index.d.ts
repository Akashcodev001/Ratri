export type Role = 'HOST' | 'MODERATOR' | 'MEMBER' | 'GUEST';
export type RoomStatus = 'CREATED' | 'ACTIVE' | 'IDLE' | 'EXPIRED' | 'ENDED';
export type RoomMode = 'VC' | 'WATCH' | 'SCREEN_SHARE' | 'MUSIC' | 'GAME' | 'CHILL';
export type Personality = 'movie-night' | 'music-party' | 'meme-night' | 'gaming' | 'chill' | 'couple' | 'party' | 'study';
export type Capability = 'playback.control' | 'media.change' | 'queue.edit' | 'screen.share' | 'mic.use' | 'camera.use' | 'chat.send' | 'chat.gif' | 'reaction.send' | 'invite' | 'room.lock' | 'member.kick' | 'member.mute' | 'role.assign' | 'chat.clear' | 'room.end';
export interface RoomSettings {
    name: string;
    personality: Personality;
    maxParticipants: number;
    locked: boolean;
    requireApproval: boolean;
    slowModeSeconds: number;
    waitForEveryoneBuffering: boolean;
    restoreHostOnReturn: boolean;
    allowGifs: boolean;
    capabilities: Record<Capability, Role[]>;
}
export interface PublicRoomInfo {
    roomCode: string;
    name: string;
    status: RoomStatus;
    personality: Personality;
    locked: boolean;
    requiresPassword: boolean;
    requiresApproval: boolean;
    participantCount: number;
    maxParticipants: number;
}
export interface Participant {
    id: string;
    socketId: string;
    name: string;
    isHost: boolean;
    micOn: boolean;
    videoOn: boolean;
    isScreenSharing?: boolean;
    avatarUrl?: string;
    role?: Role;
}
export type GameId = 'trivia-clash' | 'word-dash' | 'emoji-riddle' | 'math-blitz' | 'memory-matrix';
export interface GamePlayer {
    socketId: string;
    name: string;
    score: number;
    isReady: boolean;
    avatarUrl?: string;
    lastAnswer?: string;
    isCorrect?: boolean;
}
export interface GameQuestion {
    id: number;
    question: string;
    options: string[];
    correctIndex: number;
    timeLimitSeconds: number;
    category?: string;
    hint?: string;
    emojiCode?: string;
}
export interface GameSession {
    gameId: GameId;
    title: string;
    description?: string;
    sessionId: string;
    status: 'LOBBY' | 'IN_PROGRESS' | 'FINISHED';
    players: GamePlayer[];
    spectators: string[];
    maxPlayers: number;
    minPlayers: number;
    currentQuestionIndex: number;
    totalQuestions: number;
    currentQuestion?: GameQuestion;
    timerSeconds: number;
    winnerSocketId?: string;
}
export interface RoomStatePayload {
    roomCode: string;
    mode: RoomMode;
    previousMode: RoomMode;
    videoUrl?: string;
    videoId?: string;
    isPlaying?: boolean;
    currentTime?: number;
    activePresenterSocketId?: string;
    activePresenterName?: string;
    activeGame?: GameSession;
}
export type AdminRole = 'SUPER_ADMIN' | 'ADMIN' | 'SUPPORT' | 'ANALYST' | 'READ_ONLY';
export interface AdminUserPublic {
    id: string;
    email: string;
    name: string;
    role: AdminRole;
    isActive: boolean;
    lastLoginAt?: string;
    createdAt: string;
}
export interface AdminAuthResponse {
    accessToken: string;
    admin: AdminUserPublic;
    expiresInSeconds: number;
}
export type HealthState = 'healthy' | 'degraded' | 'unavailable';
export interface SystemHealthMetrics {
    status: HealthState;
    apiAvailable: boolean;
    dbConnected: boolean;
    socketConnected: boolean;
    uptimeSeconds: number;
    memoryUsageMb: number;
    memoryHeapTotalMb: number;
    totalRooms: number;
    activeRooms: number;
    connectedSockets: number;
    activeParticipants: number;
    errorRateLastHour: number;
    dbLatencyMs: number;
    timestamp: string;
}
export interface ExperienceUsage {
    feature: string;
    title: string;
    count: number;
    uniqueUsers: number;
    sharePercent: number;
    trend: 'up' | 'down' | 'neutral';
}
export interface AnalyticsOverview {
    activeUsers: number;
    connectedSockets: number;
    activeRooms: number;
    visitorsToday: number;
    visitorsThisWeek: number;
    visitorsThisMonth: number;
    totalClicks: number;
    successfulInteractions: number;
    popularExperiences: ExperienceUsage[];
    roomStats: {
        createdTotal: number;
        activeTotal: number;
        idleTotal: number;
        expiredTotal: number;
        avgParticipants: number;
    };
    systemHealth: SystemHealthMetrics;
}
export interface TrafficPoint {
    date: string;
    visitors: number;
    pageViews: number;
    clicks: number;
}
export interface EngagementMetrics {
    totalClicks: number;
    interactionsByFeature: Record<string, number>;
    roomCreationsByFeature: Record<string, number>;
    conversionRatePercent: number;
}
export interface SystemErrorItem {
    id: string;
    level: 'error' | 'warn' | 'critical';
    service: string;
    message: string;
    errorCode?: string;
    fingerprint: string;
    path?: string;
    method?: string;
    statusCode?: number;
    stackTrace?: string;
    occurrences: number;
    firstSeenAt: string;
    lastSeenAt: string;
    resolved: boolean;
}
export interface AdminAuditRecord {
    id: string;
    actorEmail: string;
    action: string;
    targetType?: string;
    targetId?: string;
    result: 'SUCCESS' | 'FAILURE';
    ipHash?: string;
    timestamp: string;
    metadata?: Record<string, unknown>;
}
export interface AdminSystemSettings {
    siteName: string;
    maintenanceMode: boolean;
    allowGuestCreation: boolean;
    sessionDurationMinutes: number;
    maxRoomDurationHours: number;
    emptyRoomGracePeriodSeconds: number;
    rateLimitMaxRequestsPerMin: number;
    logRetentionDays: number;
    analyticsEnabled: boolean;
    updatedAt: string;
}
