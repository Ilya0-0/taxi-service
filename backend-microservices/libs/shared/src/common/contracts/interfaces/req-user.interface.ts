import { UserRoleId } from '../enums/user-role.enum';
import { Request } from 'express';

export interface ReqUser {
  id: number;
  role: UserRoleId;
}

export interface RequestWithUser extends Request {
  user: ReqUser;
}
