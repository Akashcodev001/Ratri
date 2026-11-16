import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { AdminAuthService } from '../services/admin-auth.service';
import { AnalyticsService } from '../services/analytics.service';
import { SystemMonitoringService } from '../services/system-monitoring.service';

@WebSocketGateway({
  namespace: '/admin',
  cors: {
    origin: (origin: string, callback: (err: Error | null, allow?: boolean) => void) => {
      callback(null, true);
    },
    credentials: true,
  },
})
export class AdminGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(AdminGateway.name);
  private heartbeatInterval?: NodeJS.Timeout;

  constructor(
    private authService: AdminAuthService,
    private analyticsService: AnalyticsService,
    private monitoringService: SystemMonitoringService,
  ) {}

  afterInit() {
    this.heartbeatInterval = setInterval(async () => {
      if (this.server) {
        try {
          const socketsMap = this.server.sockets as any;
          const count = typeof socketsMap?.size === 'number' ? socketsMap.size : (socketsMap?.length || 0);
          if (count > 0) {
            const [overview, health] = await Promise.all([
              this.analyticsService.getOverview(),
              this.monitoringService.getHealthMetrics(),
            ]);
            this.server.emit('admin:metrics:update', overview);
            this.server.emit('admin:system:health', health);
          }
        } catch (e: any) {
          this.logger.warn(`Failed to broadcast admin heartbeat: ${e?.message}`);
        }
      }
    }, 4000);
  }

  async handleConnection(client: Socket) {
    const rawToken = client.handshake.auth?.token || client.handshake.headers?.authorization;
    const token = rawToken ? String(rawToken).replace('Bearer ', '').trim() : '';

    if (!token) {
      this.logger.warn(`Unauthorized admin socket connection rejected: ${client.id}`);
      client.disconnect(true);
      return;
    }

    const payload = await this.authService.verifyAdminToken(token);
    if (!payload) {
      this.logger.warn(`Invalid or expired admin socket token for client: ${client.id}`);
      client.disconnect(true);
      return;
    }

    client.data.admin = payload;
    this.logger.log(`Admin socket connected: ${payload.email} (${client.id})`);

    // Emit initial metrics upon connecting
    try {
      const overview = await this.analyticsService.getOverview();
      client.emit('admin:metrics:update', overview);
    } catch {}
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Admin socket disconnected: ${client.id}`);
  }
}
