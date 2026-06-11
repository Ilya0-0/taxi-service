import { defaultRoles } from './constants';
import { ChangePasswordDto } from './dtos/changePasswordDto';
import { GetUsersDto } from './dtos/getUser.dto';
import { UpdateUserDetailsDto } from './dtos/updateUserDetailsDto';
import {
	AppErrors,
	AppLogs,
	comparePasswords,
	hashPassword,
	LoggerService,
	Role,
	User,
} from '@app/shared';
import { UserRoleId } from '@app/shared/common/contracts/enums/user-role.enum';
import { HttpStatus, Injectable, OnModuleInit } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

@Injectable()
export class UsersService implements OnModuleInit {
	constructor(
		@InjectRepository(User)
		private usersRepository: Repository<User>,
		@InjectRepository(Role)
		private roleRepository: Repository<Role>,
		private logger: LoggerService
	) {}

	async onModuleInit() {
		await this.seedRoles();
	}

	private async seedRoles() {
		console.log('[DB] Checking default roles...');

		for (const role of defaultRoles) {
			const existingRole = await this.roleRepository.findOne({
				where: { id: role.id },
			});

			if (!existingRole) {
				await this.roleRepository.save(role);
				console.log(`[DB] Role "${role.roleName}" created.`);
			}
		}
	}

	async getAllUsersWithRoles(query: GetUsersDto): Promise<{
		rows: User[];
		count: number;
	}> {
		const { page = 1, limit = 10 } = query;
		const offset = (page - 1) * limit;

		const [rows, count] = await this.usersRepository.findAndCount({
			relations: ['role'],
			select: ['id', 'email', 'fullName', 'phone', 'roleId'],

			take: limit,
			skip: offset,
			order: { id: 'ASC' },
		});

		return { rows, count };
	}

	async findById(userId: number): Promise<User> {
		const user = await this.usersRepository.findOne({
			where: { id: userId },
			relations: ['role'],
		});

		if (!user) {
			this.logger.debug(AppLogs.USER_NOT_FOUND(userId));
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.USER_NOT_FOUND,
			});
		}

		this.logger.debug(AppLogs.USER_FOUND(userId));

		return user;
	}

	async findByIds(userIds: number[]): Promise<User[]> {
		if (!userIds.length) return [];

		const users = await this.usersRepository.find({
			where: {
				id: In(userIds),
			},
			relations: ['role'],
		});

		this.logger.debug(`Found ${users.length} users for provided IDs`);
		return users;
	}

	async findUserByEmail(email: string): Promise<User | null> {
		const user = await this.usersRepository.findOne({
			where: { email },
			relations: ['role'],
		});

		if (!user) {
			return null;
		}

		return user;
	}

	async create(email: string, password: string): Promise<User> {
		return this.usersRepository.save({
			roleId: UserRoleId.Unverified,
			email,
			password,
		});
	}

	async updateUser(
		userId: number,
		updateData: UpdateUserDetailsDto
	): Promise<User> {
		const userToUpdate = await this.findById(userId);

		const mergedUser = this.usersRepository.merge(userToUpdate, updateData);

		const updatedUser = await this.usersRepository.save(mergedUser);

		return updatedUser;
	}

	async deleteUser(id: number): Promise<{ message: string }> {
		const deleteResult = await this.usersRepository.delete(id);

		if (deleteResult.affected === 0) {
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.USER_NOT_FOUND,
			});
		}

		return {
			message: `User deleted successfully`,
		};
	}

	async changePassword(
		userId: number,
		passwords: ChangePasswordDto
	): Promise<User> {
		const user = await this.findById(userId);

		const isPasswordValid = comparePasswords(
			passwords.currentPassword,
			user.password
		);

		if (!isPasswordValid) {
			this.logger.error(AppLogs.CURRENT_PASSWORD_INCORRECT(userId));
			throw new RpcException({
				statusCode: HttpStatus.BAD_REQUEST,
				message: AppErrors.CURRENT_PASSWORD_INCORRECT,
			});
		}

		const newHashedPassword = hashPassword(passwords.newPassword);

		user.password = newHashedPassword;

		const updatedUser = await this.usersRepository.save(user);

		return updatedUser;
	}

	async updateUserRole(id: number, roleId: number): Promise<User> {
		const userToUpdate = await this.findById(id);
		const newRole = await this.roleRepository.findOneBy({ id: roleId });

		if (!newRole) {
			this.logger.error(AppLogs.CANNOT_UPDATE_USER_ROLE(id, roleId));
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.ROLE_NOT_FOUND,
			});
		}

		userToUpdate.role = newRole;

		return await this.usersRepository.save(userToUpdate);
	}
}
