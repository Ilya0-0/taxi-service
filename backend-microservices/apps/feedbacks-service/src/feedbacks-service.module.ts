import { FeedbacksController } from './feedbacks-service.controller';
import { FeedbacksService } from './feedbacks-service.service';
import { OutboxProcessor } from './outbox-processor.service';
import {
	CARS_SERVICE_INJ_KEY,
	Feedback,
	feedbackTypeOrmConfig,
	LoggerModule,
	Outbox,
	PendingCar,
	RABBITMQ_CARS_QUEUE_KEY,
	RedisCacheModule,
	RmqModule,
} from '@app/shared';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
	controllers: [FeedbacksController],
	providers: [FeedbacksService, OutboxProcessor],
	exports: [FeedbacksService],
	imports: [
		ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
		TypeOrmModule.forFeature([Feedback, PendingCar, Outbox]),
		ScheduleModule.forRoot(),
		LoggerModule,
		RedisCacheModule.register('feedbacks'),

		TypeOrmModule.forRootAsync({
			useFactory: (config: ConfigService) => ({
				...feedbackTypeOrmConfig(config),
				synchronize: config.get('NODE_ENV') === 'dev',
			}),
			inject: [ConfigService],
		}),

		RmqModule.registerRmq(CARS_SERVICE_INJ_KEY, RABBITMQ_CARS_QUEUE_KEY),
	],
})
export class FeedbacksModule {}
