import { Injectable, UnauthorizedException, ForbiddenException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as crypto from 'crypto';
import { AdminUser, AdminUserDocument } from '../schemas/admin-user.schema';
import { AdminLoginDto } from '../dto/admin-login.dto';
import { AdminAuthResponse, AdminUserPublic } from '@ratri/types';
import { AdminAuditService } from './admin-audit.service';

export interface AdminJwtPayload {
  sub: string;
  email: string;
  role: string;
  name: string;
  sid: string;
  adm: boolean;
  exp?: number;
}

@Injectable()
export class AdminAuthService {
  private readonly logger = new Logger(AdminAuthService.name);
  private revokedSessions = new Set<string>();

  constructor(
    @InjectModel(AdminUser.name) private adminUserModel: Model<AdminUserDocument>,
    private jwtService: JwtService,
    private auditService: AdminAuditService,
  ) {}

  hashPassword(password: string, salt: string): string {
    return crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  }

  generateSalt(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  verifyPassword(password: string, salt: string, storedHash: string): boolean {
    const computed = this.hashPassword(password, salt);
    const computedBuf = Buffer.from(computed, 'hex');
    const storedBuf = Buffer.from(storedHash, 'hex');
    if (computedBuf.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(computedBuf, storedBuf);
  }

  async login(dto: AdminLoginDto, clientIp?: string): Promise<AdminAuthResponse> {
    const email = dto.email.trim().toLowerCase();
    const admin = await this.adminUserModel.findOne({ email });

    if (!admin) {
      await this.auditService.log({
        actorAdminId: 'UNKNOWN',
        actorEmail: email,
        action: 'ADMIN_LOGIN_FAILURE',
        result: 'FAILURE',
        metadata: { reason: 'User not found' },
        ip: clientIp,
      });
      throw new UnauthorizedException('Invalid credentials or access unavailable.');
    }

    if (!admin.isActive) {
      await this.auditService.log({
        actorAdminId: admin._id.toString(),
        actorEmail: admin.email,
        action: 'ADMIN_LOGIN_INACTIVE',
        result: 'FAILURE',
        metadata: { reason: 'Account disabled' },
        ip: clientIp,
      });
      throw new ForbiddenException('Account disabled. Contact a Super Administrator.');
    }

    // Lockout check
    if (admin.lockoutUntil && admin.lockoutUntil > new Date()) {
      const waitMinutes = Math.ceil((admin.lockoutUntil.getTime() - Date.now()) / 60000);
      throw new ForbiddenException(`Account temporarily locked. Please try again in ${waitMinutes} minutes.`);
    }

    const isValid = this.verifyPassword(dto.password, admin.salt, admin.passwordHash);

    if (!isValid) {
      const failed = (admin.failedLoginAttempts || 0) + 1;
      let lockoutUntil: Date | undefined;

      if (failed >= 5) {
        // 15-minute lockout after 5 consecutive failures
        lockoutUntil = new Date(Date.now() + 15 * 60 * 1000);
        this.logger.warn(`Admin account ${email} locked out due to 5 failed attempts.`);
      }

      await this.adminUserModel.updateOne(
        { _id: admin._id },
        { $set: { failedLoginAttempts: failed, lockoutUntil } }
      );

      await this.auditService.log({
        actorAdminId: admin._id.toString(),
        actorEmail: admin.email,
        action: 'ADMIN_LOGIN_INVALID_PASSWORD',
        result: 'FAILURE',
        metadata: { failedAttempts: failed },
        ip: clientIp,
      });

      throw new UnauthorizedException('Invalid credentials or access unavailable.');
    }

    // Login success: reset failed attempts, update last login, issue session
    const sessionId = crypto.randomUUID();
    await this.adminUserModel.updateOne(
      { _id: admin._id },
      {
        $set: {
          failedLoginAttempts: 0,
          lockoutUntil: null,
          lastLoginAt: new Date(),
          currentSessionId: sessionId,
        },
      }
    );

    const payload: AdminJwtPayload = {
      sub: admin._id.toString(),
      email: admin.email,
      role: admin.role,
      name: admin.name,
      sid: sessionId,
      adm: true,
    };

    const expiresInSeconds = 8 * 60 * 60; // 8 hours admin session
    const accessToken = this.jwtService.sign(payload, { expiresIn: expiresInSeconds });

    await this.auditService.log({
      actorAdminId: admin._id.toString(),
      actorEmail: admin.email,
      action: 'ADMIN_LOGIN_SUCCESS',
      result: 'SUCCESS',
      metadata: { role: admin.role, sessionId },
      ip: clientIp,
    });

    return {
      accessToken,
      expiresInSeconds,
      admin: this.toPublicAdmin(admin),
    };
  }

  async verifyAdminToken(token: string): Promise<AdminJwtPayload | null> {
    try {
      const payload = this.jwtService.verify(token) as AdminJwtPayload;
      if (!payload?.adm || !payload.sub || !payload.sid) return null;
      if (this.revokedSessions.has(payload.sid)) return null;

      // Verify admin user is still active in DB
      const admin = await this.adminUserModel.findById(payload.sub).select('isActive currentSessionId role');
      if (!admin || !admin.isActive) return null;
      if (admin.currentSessionId && admin.currentSessionId !== payload.sid) {
        // Replaced by a more recent login
        return null;
      }

      return payload;
    } catch {
      return null;
    }
  }

  async logout(adminId: string, sessionId?: string): Promise<void> {
    if (sessionId) {
      this.revokedSessions.add(sessionId);
    }
    await this.adminUserModel.updateOne(
      { _id: adminId },
      { $unset: { currentSessionId: 1 } }
    );
  }

  toPublicAdmin(admin: AdminUserDocument | AdminUser): AdminUserPublic {
    const id = (admin as any)._id ? (admin as any)._id.toString() : (admin as any).id;
    return {
      id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
      isActive: admin.isActive,
      lastLoginAt: admin.lastLoginAt ? admin.lastLoginAt.toISOString() : undefined,
      createdAt: (admin as any).createdAt ? (admin as any).createdAt.toISOString() : new Date().toISOString(),
    };
  }
}
