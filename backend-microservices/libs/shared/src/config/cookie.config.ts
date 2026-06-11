import { convertLifetimeStringToMilliseconds } from '../common/utils/convertLifetimeStringToMilliseconds';
import { AppErrors } from '../constants';
import { registerAs } from '@nestjs/config';

export const REFRESH_COOKIE_KEY = 'refreshToken';

export default registerAs('cookie', () => {
	const maxAge = process.env.REFRESH_TOKEN_LIFETIME;

	if (!maxAge) {
		throw new Error(AppErrors.MISSING_REFRESH_TOKEN_LIFETIME);
	}

	return {
		name: REFRESH_COOKIE_KEY,
		options: {
			path: '/',
			domain: process.env.FRONTEND_HOST,
			httpOnly: true,
			sameSite: 'strict' as const,
			secure: process.env.NODE_ENV === 'production',
			maxAge: convertLifetimeStringToMilliseconds(maxAge),
		},
	};
});
