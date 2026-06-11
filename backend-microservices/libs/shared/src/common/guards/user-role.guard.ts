import { UserRole, UserRoleId } from '../contracts/enums/user-role.enum';
import { RequestWithUser, REQUIRED_ROLES } from '@app/shared';
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';

@Injectable()
export class UserRoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const requiredRoles = this.reflector.get<UserRole[]>(
      REQUIRED_ROLES,
      context.getHandler(),
    );

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const roleId = request.user.role;

    const userRoleName = UserRoleId[roleId] as unknown as UserRole;

    return requiredRoles.includes(userRoleName);
  }
}
