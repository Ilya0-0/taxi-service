import { GatewayModule } from './gateway.module';
import { setupSwagger } from '@app/shared';
import { ClassSerializerInterceptor } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory, Reflector } from '@nestjs/core';
import { Transport } from '@nestjs/microservices';
import cookieParser from 'cookie-parser';

async function bootstrap() {
	const app = await NestFactory.create(GatewayModule);
	const configService = app.get(ConfigService);

	app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

	app.use(cookieParser());

	const publicOrigin =
		configService.get<string>('PUBLIC_ORIGIN') || 'http://localhost:3000';

	app.enableCors({
		origin: publicOrigin,
		methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
		credentials: true,
	});

	setupSwagger(app);

	app.connectMicroservice({
		transport: Transport.RMQ,
		options: {
			urls: [configService.get<string>('RABBITMQ_URL')],
			queue: 'orders_events_queue',
			queueOptions: { durable: true },
		},
	});

	await app.startAllMicroservices();

	const port = configService.get<number>('GATEWAY_PORT') || 3000;

	await app.listen(port, '0.0.0.0');

	console.log(`🚀 Gateway is running on: http://localhost:${port}`);
	console.log(`📄 Swagger: http://localhost:${port}/api-docs`);
}
bootstrap();
