import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AdminRole } from '@ratri/types';
import { ADMIN_ROLES_KEY } from '../decorators/admin-roles.decorator';

const ROLE_HIERARCHY: Record<AdminRole, number> = {
  SUPER_ADMIN: 100,
  ADMIN: 80,
  SUPPORT: 50,
  ANALYST: 40,
  READ_ONLY: 20,
};

@Injectable()
export class AdminRolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<AdminRole[]>(ADMIN_ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true; // No specific role required, any authenticated admin is allowed
    }

    const { admin } = context.switchToHttp().getRequest();
    if (!admin?.role) {
      throw new ForbiddenException('Insufficient administrative privileges.');
    }

    // SUPER_ADMIN has access to everything
    if (admin.role === 'SUPER_ADMIN') {
      return true;
    }

    // Direct match
    if (requiredRoles.includes(admin.role)) {
      return true;
    }

    // Hierarchy check: user role must be >= minimum required role
    const userRank = ROLE_HIERARCHY[admin.role as AdminRole] || 0;
    const minRequiredRank = Math.min(...requiredRoles.map(r => ROLE_HIERARCHY[r] || 0));

    if (userRank >= minRequiredRank) {
      return true;
    }

    throw new ForbiddenException(`Action requires role: ${requiredRoles.join(' or ')}.`);
  }
}
