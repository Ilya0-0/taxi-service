import { UsersModule } from './users-service.module';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(UsersModule);
  const configService = app.get(ConfigService);

  const httpPort = +configService.get('USERS_PORT_HTTP');
  const tcpPort = +configService.get('USERS_PORT_TCP');

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: {
      host: '0.0.0.0',
      port: tcpPort,
    },
  });

  await app.startAllMicroservices();
  await app.listen(httpPort);
  console.log(`🔐 Users Service is running on: http://localhost:${httpPort}`);
}
bootstrap();
