import type { ChangePasswordDto } from './dtos/changePasswordDto';
import type { createUserDto } from './dtos/createUserDto';
import { GetUsersDto } from './dtos/getUser.dto';
import type { UpdateUserDetailsDto } from './dtos/updateUserDetailsDto';
import { UsersService } from './users-service.service';
import { User } from '@app/shared';
import { Controller, UnauthorizedException } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class UsersController {
	constructor(private readonly usersService: UsersService) {}

	@MessagePattern({ cmd: 'get_all_users' })
	async getAllUsers(
		@Payload() query: GetUsersDto
	): Promise<{ rows: User[]; count: number }> {
		return this.usersService.getAllUsersWithRoles(query);
	}

	@MessagePattern({ cmd: 'get_me' })
	async getCurrentUser(@Payload() tcpUserId: number): Promise<User> {
		const userId = tcpUserId;

		if (!userId) {
			throw new UnauthorizedException('User ID not found');
		}

		return await this.usersService.findById(userId);
	}

	@MessagePattern({ cmd: 'get_user_by_id' })
	async getUserById(@Payload() id: number): Promise<User> {
		return await this.usersService.findById(id);
	}

	@MessagePattern({ cmd: 'get_users_by_ids' })
	async getUsersByIds(@Payload() ids: number[]): Promise<User[]> {
		const userIds = Array.isArray(ids) ? ids : [ids];
		return await this.usersService.findByIds(userIds);
	}

	@MessagePattern({ cmd: 'get_user_by_email' })
	async getUserByEmail(@Payload() email: string): Promise<User | null> {
		return await this.usersService.findUserByEmail(email);
	}

	@MessagePattern({ cmd: 'post_user' })
	async createUser(@Payload() userData: createUserDto): Promise<User> {
		return await this.usersService.create(userData.email, userData.password);
	}

	@MessagePattern({ cmd: 'put_user_role' })
	async updateUserRole(
		@Payload() payload: { userId: number; roleId: number }
	): Promise<{ message: string }> {
		await this.usersService.updateUserRole(payload.userId, payload.roleId);
		return { message: 'Role updated successfully' };
	}

	@MessagePattern({ cmd: 'put_user' })
	async updateUser(
		@Payload() updateData: UpdateUserDetailsDto & { userId: number }
	): Promise<{ message: string }> {
		const userData = {
			fullName: updateData.fullName,
			phone: updateData.phone,
		};

		await this.usersService.updateUser(updateData.userId, userData);
		await this.usersService.updateUserRole(updateData.userId, 1);

		return { message: 'User updated successfully' };
	}

	@MessagePattern({ cmd: 'delete_user_by_id' })
	async deleteUser(@Payload() id: number): Promise<{ message: string }> {
		return await this.usersService.deleteUser(id);
	}

	@MessagePattern({ cmd: 'put_password' })
	async changePassword(
		@Payload() data: ChangePasswordDto & { userId: number }
	): Promise<{ message: string }> {
		await this.usersService.changePassword(data.userId, {
			currentPassword: data.currentPassword,
			newPassword: data.newPassword,
		});

		return { message: 'Password updated successfully.' };
	}
}
