import { AuthService } from './auth-service.service';
import { comparePasswords, hashPassword, LoggerService } from '@app/shared';
import authConfig from '@app/shared/config/auth.config';
import { RedisService } from '@app/shared/modules/redis/redis.service';
import { createMockUser } from '@app/shared/test-utils/factories';
import { JwtService } from '@nestjs/jwt';
import { RpcException } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import { of } from 'rxjs';

const mockUsersClient = {
	send: jest.fn(),
};

const mockJwtService = {
	sign: jest.fn(() => 'test_token'),
};

const mockAuthConfig = {
	refreshTTL: '7d',
	refreshSecret: 'secret',
};

jest.mock('@app/shared/common/utils/passwordUtils', () => ({
	...jest.requireActual('@app/shared'),
	comparePasswords: jest.fn(),
	hashPassword: jest.fn(),
}));

describe('AuthService', () => {
	let service: AuthService;
	let redis: jest.Mocked<RedisService>;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				AuthService,
				{ provide: authConfig.KEY, useValue: mockAuthConfig },
				{ provide: JwtService, useValue: mockJwtService },
				{
					provide: LoggerService,
					useValue: { warn: jest.fn(), log: jest.fn() },
				},
				{ provide: 'USERS_CLIENT', useValue: mockUsersClient },
				{ provide: RedisService, useValue: { set: jest.fn(), del: jest.fn() } },
			],
		}).compile();

		service = module.get<AuthService>(AuthService);
		redis = module.get(RedisService);
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	describe('signIn', () => {
		it('should return tokens if credentials are valid', async () => {
			const mockUser = createMockUser({ password: 'hashed_password' });
			mockUsersClient.send.mockReturnValue(of(mockUser));

			(comparePasswords as jest.Mock).mockReturnValue(true);

			const result = await service.signIn({
				email: mockUser.email,
				password: 'raw_password',
			});

			expect(result).toHaveProperty('accessToken');
		});

		it('should throw Unauthorized if password is invalid', async () => {
			const mockUser = createMockUser();
			mockUsersClient.send.mockReturnValue(of(mockUser));
			(comparePasswords as jest.Mock).mockReturnValue(false);

			await expect(
				service.signIn({ email: 'a@b.com', password: '1' })
			).rejects.toThrow(RpcException);
		});
	});

	describe('signUp', () => {
		it('should create a new user if email is free', async () => {
			const authDto = { email: 'new@test.com', password: 'password' };
			const mockUser = createMockUser({ email: authDto.email });

			mockUsersClient.send
				.mockReturnValueOnce(of(null))
				.mockReturnValueOnce(of(mockUser));

			(hashPassword as jest.Mock).mockReturnValue('hashed_pass');

			const result = await service.signUp(authDto);

			expect(result.email).toBe(authDto.email);
			expect(mockUsersClient.send).toHaveBeenCalledWith(
				{ cmd: 'post_user' },
				expect.objectContaining({ password: 'hashed_pass' })
			);
		});

		it('should throw Conflict if user already exists', async () => {
			mockUsersClient.send.mockReturnValue(of(createMockUser()));

			await expect(
				service.signUp({ email: 'exists@test.com', password: '1' })
			).rejects.toThrow(RpcException);
		});
	});

	describe('logout', () => {
		it('should remove refresh token from redis', async () => {
			await service.logout(123);
			expect(redis.del).toHaveBeenCalledWith('refresh_u123');
		});
	});
});
