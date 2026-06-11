import { comparePasswords, hashPassword } from '@app/shared';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('Password Utils (bcrypt)', () => {
	const password = 'mySecretPassword';
	const hashed = 'hashed_result';

	afterEach(() => {
		jest.clearAllMocks();
	});

	describe('hashPassword', () => {
		it('should call bcrypt hashSync with a generated salt', () => {
			const salt = 'random_salt';
			(bcrypt.genSaltSync as jest.Mock).mockReturnValue(salt);
			(bcrypt.hashSync as jest.Mock).mockReturnValue(hashed);

			const result = hashPassword(password);

			expect(bcrypt.genSaltSync).toHaveBeenCalled();
			expect(bcrypt.hashSync).toHaveBeenCalledWith(password, salt);
			expect(result).toBe(hashed);
		});
	});

	describe('comparePasswords', () => {
		it('should return true if passwords match', () => {
			(bcrypt.compareSync as jest.Mock).mockReturnValue(true);

			const result = comparePasswords(password, hashed);

			expect(bcrypt.compareSync).toHaveBeenCalledWith(password, hashed);
			expect(result).toBe(true);
		});

		it('should return false if passwords do not match', () => {
			(bcrypt.compareSync as jest.Mock).mockReturnValue(false);

			const result = comparePasswords('wrong_password', hashed);

			expect(result).toBe(false);
		});
	});
});
