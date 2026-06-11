import { FeedbacksModule } from './feedbacks-service.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
	const app = await NestFactory.create(FeedbacksModule);
	const configService = app.get(ConfigService);

	app.connectMicroservice<MicroserviceOptions>({
		transport: Transport.RMQ,
		options: {
			urls: [configService.get('RABBITMQ_URL') as string],
			queue: 'feedback_queue',
			queueOptions: {
				durable: true,
			},
		},
	});

	const httpPort = +configService.get('FEEDBACKS_PORT_HTTP');

	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true,
			transform: true,
		})
	);

	await app.startAllMicroservices();
	await app.listen(httpPort);
	console.log(
		`🔐 Feedbacks Service is running on: http://localhost:${httpPort}`
	);
}
bootstrap();
