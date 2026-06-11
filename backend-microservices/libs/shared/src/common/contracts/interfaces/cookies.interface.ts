import { Request } from 'express';

interface ExpectedCookies {
  refreshToken: string | undefined;
}

export interface RequestWithCookies extends Request {
  cookies: ExpectedCookies;
}
