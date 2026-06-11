import { CommentsModule } from './comments/comments.module';
import { OrdersModule } from './orders/orders.module';
import { LoggerModule, ordersTypeormconfig } from '@app/shared';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		TypeOrmModule.forRootAsync({
			useFactory: (config: ConfigService) => ({
				...ordersTypeormconfig(config),
				synchronize: config.get('NODE_ENV') === 'dev',
			}),
			inject: [ConfigService],
		}),
		LoggerModule,
		OrdersModule,
		CommentsModule,
	],
})
export class AppModule {}
