import { RequestWithCookies } from '../contracts';
import { extractRefreshTokenFromCookies } from './extractRefreshTokenFromCookies';
import { REFRESH_COOKIE_KEY } from '@app/shared/config';

describe('extractRefreshTokenFromCookies', () => {
	const MOCK_TOKEN = 'test-refresh-token-123';

	it('should return the token when the cookie is present', () => {
		const mockReq = {
			cookies: {
				[REFRESH_COOKIE_KEY]: MOCK_TOKEN,
			},
		} as RequestWithCookies;

		const result = extractRefreshTokenFromCookies(mockReq);

		expect(result).toBe(MOCK_TOKEN);
	});

	it('should return null if the cookies object is missing', () => {
		const mockReq = {} as RequestWithCookies;

		const result = extractRefreshTokenFromCookies(mockReq);

		expect(result).toBeNull();
	});

	it('should return null if the specific refresh cookie key is missing', () => {
		const mockReq = {
			cookies: {
				some_other_cookie: 'data',
			},
		} as unknown as RequestWithCookies;

		const result = extractRefreshTokenFromCookies(mockReq);

		expect(result).toBeNull();
	});

	it('should return null if req itself is undefined', () => {
		const result = extractRefreshTokenFromCookies(undefined as any);
		expect(result).toBeNull();
	});
});
