import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AdminUser, AdminUserDocument } from '../schemas/admin-user.schema';
import { AdminAuthService } from './admin-auth.service';

@Injectable()
export class AdminSeedService implements OnModuleInit {
  private readonly logger = new Logger(AdminSeedService.name);

  constructor(
    @InjectModel(AdminUser.name) private adminUserModel: Model<AdminUserDocument>,
    private authService: AdminAuthService,
  ) {}

  async onModuleInit() {
    await this.seedInitialSuperAdmin();
  }

  async seedInitialSuperAdmin() {
    try {
      const superAdminCount = await this.adminUserModel.countDocuments({ role: 'SUPER_ADMIN' });
      if (superAdminCount > 0) {
        return; // Super admin already provisioned
      }

      const email = (process.env.ADMIN_INITIAL_EMAIL || 'admin@ratri.app').trim().toLowerCase();
      const password = process.env.ADMIN_INITIAL_PASSWORD || 'RatriAdmin#2026!SecureKey';
      const name = process.env.ADMIN_INITIAL_NAME || 'Lead Administrator';

      const existingUser = await this.adminUserModel.findOne({ email });
      if (existingUser) {
        existingUser.role = 'SUPER_ADMIN';
        await existingUser.save();
        this.logger.log(`Elevated existing user ${email} to SUPER_ADMIN role.`);
        return;
      }

      const salt = this.authService.generateSalt();
      const passwordHash = this.authService.hashPassword(password, salt);

      await this.adminUserModel.create({
        email,
        name,
        role: 'SUPER_ADMIN',
        passwordHash,
        salt,
        isActive: true,
      });

      this.logger.log(`Initialized primary SUPER_ADMIN [${email}]. Change default credentials in production.`);
    } catch (err: any) {
      this.logger.error(`Error during admin bootstrap seed: ${err?.message}`);
    }
  }
}
