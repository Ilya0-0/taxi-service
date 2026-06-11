import { RequestWithCookies } from '../contracts';
import { REFRESH_COOKIE_KEY } from '@app/shared/config';

export const extractRefreshTokenFromCookies = (req: RequestWithCookies) => {
	if (req?.cookies && REFRESH_COOKIE_KEY in req.cookies) {
		return req.cookies[REFRESH_COOKIE_KEY] as string;
	}

	return null;
};
