import { convertLifetimeStringToMilliseconds } from './convertLifetimeStringToMilliseconds';
import { AppErrors } from '@app/shared/constants';

describe('convertLifetimeStringToMilliseconds', () => {
	describe('Success cases', () => {
		it('should correctly convert minutes to milliseconds (10m)', () => {
			const result = convertLifetimeStringToMilliseconds('10m');
			// 10 * 60 * 1000 = 600000
			expect(result).toBe(600_000);
		});

		it('should correctly convert days to milliseconds (1d)', () => {
			const result = convertLifetimeStringToMilliseconds('1d');
			// 1 * 24 * 60 * 60 * 1000 = 86400000
			expect(result).toBe(86_400_000);
		});

		it('should correctly convert large values (30d)', () => {
			const result = convertLifetimeStringToMilliseconds('30d');
			const expected = 30 * 24 * 60 * 60 * 1000;
			expect(result).toBe(expected);
		});
	});

	describe('Error cases', () => {
		it('should throw INVALID_TTL_FORMAT if string is empty', () => {
			expect(() => convertLifetimeStringToMilliseconds('')).toThrow(
				AppErrors.INVALID_TTL_FORMAT
			);
		});

		it('should throw INVALID_TTL_FORMAT if no digits provided (only postfix)', () => {
			expect(() => convertLifetimeStringToMilliseconds('m')).toThrow(
				AppErrors.INVALID_TTL_FORMAT
			);
		});

		it('should throw INVALID_TTL_FORMAT if format is completely wrong', () => {
			expect(() => convertLifetimeStringToMilliseconds('abc')).toThrow(
				AppErrors.INVALID_TTL_FORMAT
			);
		});

		it('should throw UNSUPPORTED_TIME_POSTFIX for unknown postfix (e.g., "h" for hours)', () => {
			expect(() => convertLifetimeStringToMilliseconds('5h' as any)).toThrow(
				AppErrors.UNSUPPORTED_TIME_POSTFIX('h')
			);
		});

		it('should throw error if digits are invalid', () => {
			expect(() => convertLifetimeStringToMilliseconds('NaNm')).toThrow(
				AppErrors.INVALID_TTL_FORMAT
			);
		});
	});
});
