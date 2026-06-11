import { UserRole } from '@app/shared';

export const defaultRoles = [
  { id: 1, roleName: UserRole.Customer },
  { id: 2, roleName: UserRole.Driver },
  { id: 3, roleName: UserRole.Administrator },
  { id: 4, roleName: UserRole.Unverified },
];
