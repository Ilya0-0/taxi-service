import { AppErrors, AppLogs, LoggerService } from '@app/shared';
import { JwtPayload } from '@app/shared/common/contracts/interfaces/jwt.interface';
import { convertLifetimeStringToMilliseconds } from '@app/shared/common/utils/convertLifetimeStringToMilliseconds';
import {
	comparePasswords,
	hashPassword,
} from '@app/shared/common/utils/passwordUtils';
import authConfig from '@app/shared/config/auth.config';
import { AuthInputDto } from '@app/shared/dtos/auth';
import { User } from '@app/shared/entities';
import { RedisService } from '@app/shared/modules/redis/redis.service';
import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class AuthService {
	constructor(
		@Inject(authConfig.KEY)
		private authCfg: ConfigType<typeof authConfig>,
		private jwtService: JwtService,
		private logger: LoggerService,
		@Inject('USERS_CLIENT')
		private readonly usersClient: ClientProxy,
		private readonly redis: RedisService
	) {}

	async validateUser(userId: number): Promise<User> {
		const user = await firstValueFrom<User>(
			this.usersClient.send({ cmd: 'get_user_by_id' }, userId)
		);

		if (!user) {
			throw new RpcException({
				statusCode: HttpStatus.UNAUTHORIZED,
				message: AppErrors.USER_NOT_FOUND,
			});
		}

		return user;
	}
	generateAccessToken(payload: JwtPayload): string {
		return this.jwtService.sign(payload);
	}
	generateRefreshToken(payload: JwtPayload): string {
		const expiresIn = this.authCfg.refreshTTL;
		const secret = this.authCfg.refreshSecret;

		return this.jwtService.sign(payload, {
			secret,
			expiresIn,
		});
	}

	async generateTokens(userId: number): Promise<{
		accessToken: string;
		refreshToken: string;
	}> {
		const { role } = await firstValueFrom<User>(
			this.usersClient.send({ cmd: 'get_user_by_id' }, userId)
		);

		const payload: JwtPayload = {
			sub: userId,
			role: role.roleName,
		};

		const newAccessToken = this.generateAccessToken(payload);
		const newRefreshToken = this.generateRefreshToken(payload);

		const ttlInMs = convertLifetimeStringToMilliseconds(
			this.authCfg.refreshTTL
		);

		await this.redis.set(`refresh_u${userId}`, newRefreshToken, ttlInMs);

		return {
			accessToken: newAccessToken,
			refreshToken: newRefreshToken,
		};
	}

	async signIn(
		data: AuthInputDto
	): Promise<{ accessToken: string; refreshToken: string }> {
		const user = await firstValueFrom<User | null>(
			this.usersClient.send({ cmd: 'get_user_by_email' }, data.email)
		);

		if (!user) {
			this.logger.warn(AppLogs.SIGN_IN_UNKNOWN_USER_FAILED(data.email));
			throw new RpcException({
				statusCode: HttpStatus.UNAUTHORIZED,
				message: AppErrors.INVALID_LOGIN_OR_PASSWORD,
			});
		}

		const isPasswordValid = comparePasswords(data.password, user.password);

		if (!isPasswordValid) {
			this.logger.warn(AppLogs.SIGN_IN_USER_FAILED(user.email));
			throw new RpcException({
				statusCode: HttpStatus.UNAUTHORIZED,
				message: AppErrors.INVALID_LOGIN_OR_PASSWORD,
			});
		}

		this.logger.log(AppLogs.SIGN_IN_USER_SUCCESS(user.id));

		return this.generateTokens(user.id);
	}

	async signUp(data: AuthInputDto) {
		const existingUser = await firstValueFrom<User | null>(
			this.usersClient.send({ cmd: 'get_user_by_email' }, data.email)
		);

		if (existingUser) {
			this.logger.warn(AppLogs.SIGN_UP_FAILED(existingUser.email));
			throw new RpcException({
				statusCode: HttpStatus.CONFLICT,
				message: AppErrors.USER_ALREADY_EXISTS,
			});
		}

		const passwordHash = hashPassword(data.password);

		const newUser = await firstValueFrom<User>(
			this.usersClient.send(
				{ cmd: 'post_user' },
				{ email: data.email, password: passwordHash }
			)
		);

		this.logger.log(AppLogs.SIGN_UP_SUCCESS(newUser.id));
		return newUser;
	}

	async logout(userId: number): Promise<void> {
		await this.redis.del(`refresh_u${userId}`);

		this.logger.log(AppLogs.SIGN_OUT_USER_SUCCESS(userId));
	}
}
