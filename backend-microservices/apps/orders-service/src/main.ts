import { AppModule } from './orders-service.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
	const app = await NestFactory.create(AppModule);
	const configService = app.get(ConfigService);

	app.connectMicroservice<MicroserviceOptions>({
		transport: Transport.RMQ,
		options: {
			urls: [configService.get('RABBITMQ_URL') as string],
			queue: 'orders_queue',
			queueOptions: {
				durable: true,
			},
		},
	});

	const httpPort = +configService.get('ORDERS_PORT_HTTP');

	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true,
			transform: true,
			forbidNonWhitelisted: true,
		})
	);

	await app.startAllMicroservices();

	await app.listen(httpPort);

	console.log(`📦 Orders Service is running on: http://localhost:${httpPort}`);
	console.log(`🚀 Orders Microservice is listening to "orders_queue"`);
}
bootstrap();
