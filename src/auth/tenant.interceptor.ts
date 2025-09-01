import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { UserRole } from './roles.decorator';

@Injectable()
export class TenantInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (user && user.userRole !== UserRole.SUPER_ADMIN) {
      // Para usuários que não são super admin, força o filtro por empresa
      request.tenantFilter = {
        empresaId: user.empresaId
      };
    }

    return next.handle();
  }
}
