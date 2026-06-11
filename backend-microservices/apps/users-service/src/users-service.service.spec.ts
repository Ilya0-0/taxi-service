import { UsersService } from './users-service.service';
import { LoggerService, Role, User, UserRole, UserRoleId } from '@app/shared';
import {
	createMockRole,
	createMockUser,
} from '@app/shared/test-utils/factories';
import { MockRepository } from '@app/shared/test-utils/mockRepository';
import { RpcException } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

jest.mock('@app/shared', () => {
	const actual = jest.requireActual('@app/shared');
	return {
		...actual,
		hashPassword: jest.fn(() => 'hashed_password'),
		comparePasswords: jest.fn(),
	};
});

describe('UsersService', () => {
	let service: UsersService;
	let userRepository: MockRepository<User>;
	let roleRepository: MockRepository<Role>;

	const mockLogger = {
		debug: jest.fn(),
		error: jest.fn(),
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				UsersService,
				{
					provide: getRepositoryToken(User),
					useFactory: () => ({
						findOne: jest.fn(),
						findAndCount: jest.fn(),
						save: jest.fn(),
						delete: jest.fn(),
						merge: jest.fn(),
					}),
				},
				{
					provide: getRepositoryToken(Role),
					useFactory: () => ({
						findOneBy: jest.fn(),
					}),
				},
				{ provide: LoggerService, useValue: mockLogger },
			],
		}).compile();

		service = module.get<UsersService>(UsersService);
		userRepository = module.get<MockRepository<User>>(getRepositoryToken(User));
		roleRepository = module.get<MockRepository<Role>>(getRepositoryToken(Role));
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	describe('findById', () => {
		it('should return a user if found', async () => {
			const mockUser = createMockUser({ id: 1 });
			userRepository.findOne?.mockResolvedValue(mockUser);

			const result = await service.findById(1);

			expect(userRepository.findOne).toHaveBeenCalledWith({
				where: { id: 1 },
				relations: ['role'],
			});
			expect(result).toEqual(mockUser);
		});

		it('should throw RpcException if user not found', async () => {
			userRepository.findOne?.mockResolvedValue(null);

			await expect(service.findById(999)).rejects.toThrow(RpcException);
		});
	});

	describe('create', () => {
		it('should save a new unverified user', async () => {
			const email = 'new@test.com';
			const password = 'raw_password';

			await service.create(email, password);

			expect(userRepository.save).toHaveBeenCalledWith({
				roleId: UserRoleId.Unverified,
				email,
				password,
			});
		});
	});

	describe('updateUserRole', () => {
		it('should update role if user and role exist', async () => {
			const oldUser = createMockUser({ id: 1 });
			const newRole = createMockRole({ id: 2, roleName: UserRole.Driver });

			jest.spyOn(service, 'findById').mockResolvedValue(oldUser);
			roleRepository.findOneBy?.mockResolvedValue(newRole);

			userRepository.save?.mockImplementation((user) =>
				Promise.resolve({ ...user, role: newRole })
			);

			const result = await service.updateUserRole(1, 2);

			expect(result.role.id).toBe(2);
			expect(result.role.roleName).toBe('Driver');
			expect(userRepository.save).toHaveBeenCalled();
		});

		it('should throw error if role does not exist', async () => {
			const mockUser = createMockUser();
			jest.spyOn(service, 'findById').mockResolvedValue(mockUser);
			roleRepository.findOneBy?.mockResolvedValue(null);

			await expect(service.updateUserRole(1, 99)).rejects.toThrow(RpcException);
			expect(mockLogger.error).toHaveBeenCalled();
		});
	});

	describe('deleteUser', () => {
		it('should successfully delete user', async () => {
			userRepository.delete?.mockResolvedValue({ raw: 1, affected: 1 });

			const result = await service.deleteUser(1);

			expect(result.message).toContain('successfully');
		});
	});
});
