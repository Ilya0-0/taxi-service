import { CarsModule } from './cars-service.module';
import { RABBITMQ_CARS_QUEUE_KEY } from '@app/shared';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
	const app = await NestFactory.create(CarsModule);
	const configService = app.get(ConfigService);

	const httpPort = +configService.get('CARS_PORT_HTTP');
	const tcpPort = +configService.get('CARS_PORT_TCP');

	app.connectMicroservice<MicroserviceOptions>({
		transport: Transport.TCP,
		options: {
			host: '0.0.0.0',
			port: tcpPort,
		},
	});

	app.connectMicroservice<MicroserviceOptions>({
		transport: Transport.RMQ,
		options: {
			urls: [configService.get<string>('RABBITMQ_URL') as string],
			queue: RABBITMQ_CARS_QUEUE_KEY,
			queueOptions: {
				durable: true,
			},
		},
	});

	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true,
			transform: true,
		})
	);

	await app.startAllMicroservices();
	await app.listen(httpPort);
	console.log(`🔐 Cars Service is running on: http://localhost:${httpPort}`);
}
bootstrap();
