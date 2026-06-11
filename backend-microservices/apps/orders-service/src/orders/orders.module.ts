import { CommentsModule } from '../comments/comments.module';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import {
	Comment,
	LoggerModule,
	Order,
	RedisCacheModule,
	RmqModule,
} from '@app/shared';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
	controllers: [OrdersController],
	providers: [OrdersService],
	exports: [OrdersService],
	imports: [
		TypeOrmModule.forFeature([Order, Comment]),
		LoggerModule,
		RedisCacheModule.register('orders'),
		RmqModule.registerRmq('CARS_SERVICE', 'cars_queue', {
			// 'x-dead-letter-exchange': 'cars_dlx',
			// 'x-dead-letter-routing-key': 'cars_error_key',
		}),
		RmqModule.registerRmq('ORDERS_EVENTS_CLIENT', 'orders_events_queue'),
		ClientsModule.registerAsync([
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
		]),
		CommentsModule,
	],
})
export class OrdersModule {}
