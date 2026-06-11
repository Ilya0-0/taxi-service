import { AuthController } from './auth-service.controller';
import { AuthService } from './auth-service.service';
import {
	AppErrors,
	LoggerModule,
	RedisCacheModule,
	SharedDatabaseModule,
} from '@app/shared';
import { convertLifetimeStringToMilliseconds } from '@app/shared/common/utils/convertLifetimeStringToMilliseconds';
import authConfig from '@app/shared/config/auth.config';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
	imports: [
		ConfigModule.forRoot({
			load: [authConfig],
		}),
		LoggerModule,
		JwtModule.registerAsync({
			imports: [ConfigModule],
			inject: [ConfigService],
			useFactory: (config: ConfigService) => {
				const accessTTL = config.get<string>('ACCESS_TOKEN_LIFETIME');
				if (!accessTTL) {
					throw new Error(AppErrors.MISSING_ACCESS_TOKEN_LIFETIME);
				}

				return {
					secret: config.get<string>('JWT_ACCESS_TOKEN_SECRET'),
					signOptions: {
						expiresIn: convertLifetimeStringToMilliseconds(accessTTL),
					},
				};
			},
		}),
		SharedDatabaseModule,
		RedisCacheModule.register('auth'),
		ClientsModule.registerAsync([
			{
				name: 'USERS_CLIENT',
				imports: [ConfigModule],
				inject: [ConfigService],
				useFactory: (config: ConfigService) => ({
					transport: Transport.TCP,
					options: {
						host: 'localhost',
						port: config.get<number>('USERS_PORT_TCP'),
					},
				}),
			},
		]),
	],
	controllers: [AuthController],
	providers: [AuthService],
})
export class AuthModule {}
