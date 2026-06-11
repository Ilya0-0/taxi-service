import { UserRole } from '../contracts/enums/user-role.enum';
import { REQUIRED_ROLES } from '@app/shared/constants';
import { SetMetadata } from '@nestjs/common';

export const RequiredUserRoles = (...roles: UserRole[]) =>
  SetMetadata(REQUIRED_ROLES, roles);
