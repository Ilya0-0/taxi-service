import { GatewayController } from './gateway.controller';
import { OrdersWsGateway } from './orders.gateway';
import { OrdersEventsController } from './orders-events.controller';
import { AccessTokenStrategy } from './strategies/access-token.strategy';
import { RefreshTokenStrategy } from './strategies/refresh-token.strategy';
import { APP_GUARD, AuthGuard, RmqModule } from '@app/shared';
import authConfig from '@app/shared/config/auth.config';
import cookieConfig from '@app/shared/config/cookie.config';
import { createKeyv } from '@keyv/redis';
import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
		ConfigModule.forFeature(cookieConfig),
		ConfigModule.forFeature(authConfig),
		CacheModule.registerAsync({
			isGlobal: true,
			useFactory: () => ({
				stores: [createKeyv('redis://localhost:6379')],
			}),
		}),
		RmqModule.registerRmq('FEEDBACK_SERVICE', 'feedback_queue'),
		RmqModule.registerRmq('ORDERS_SERVICE', 'orders_queue'),
		RmqModule.registerRmq('ORDERS_EVENTS', 'orders_events_queue'),
		ClientsModule.registerAsync([
			{
				inject: [ConfigService],
				name: 'AUTH_CLIENT',
				useFactory: (config: ConfigService) => ({
					transport: Transport.TCP,
					options: { host: 'localhost', port: +config.get('AUTH_PORT_TCP') },
				}),
			},
			{
				inject: [ConfigService],
				name: 'USERS_CLIENT',
				useFactory: (config: ConfigService) => ({
					transport: Transport.TCP,
					options: { host: 'localhost', port: +config.get('USERS_PORT_TCP') },
				}),
			},
			{
				inject: [ConfigService],
				name: 'TARIFFS_CLIENT',
				useFactory: (config: ConfigService) => ({
					transport: Transport.TCP,
					options: { host: 'localhost', port: +config.get('TARIFFS_PORT_TCP') },
				}),
			},
			{
				inject: [ConfigService],
				name: 'CARS_CLIENT',
				useFactory: (config: ConfigService) => ({
					transport: Transport.TCP,
					options: { host: 'localhost', port: +config.get('CARS_PORT_TCP') },
				}),
			},
		]),
	],
	controllers: [GatewayController, OrdersEventsController],
	providers: [
		AccessTokenStrategy,
		RefreshTokenStrategy,
		{
			provide: APP_GUARD,
			useClass: AuthGuard,
		},
		OrdersWsGateway,
	],
})
export class GatewayModule {}
