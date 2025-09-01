import { Injectable, CanActivate, ExecutionContext, ForbiddenException, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Permission, hasPermission } from './permissions';

export const PERMISSIONS_KEY = 'permissions';

// Decorator para definir permissões necessárias
export const RequirePermissions = (...permissions: Permission[]) => 
  SetMetadata(PERMISSIONS_KEY, permissions);

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Obter permissões necessárias do decorator
    const requiredPermissions = this.reflector.getAllAndOverride<Permission[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    // Se não há permissões definidas, permite acesso
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Usuário não autenticado');
    }

    // Verificar se o usuário tem todas as permissões necessárias
    const hasAllPermissions = requiredPermissions.every(permission =>
      hasPermission(user.userRole, permission)
    );

    if (!hasAllPermissions) {
      throw new ForbiddenException(
        `Permissões insuficientes. Necessárias: ${requiredPermissions.join(', ')}`
      );
    }

    return true;
  }
}
