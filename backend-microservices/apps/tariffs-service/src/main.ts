import { TariffsModule } from './tariffs-service.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(TariffsModule);
  const configService = app.get(ConfigService);

  const httpPort = +configService.get('TARIFFS_PORT_HTTP');
  const tcpPort = +configService.get('TARIFFS_PORT_TCP');

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: {
      host: '0.0.0.0',
      port: tcpPort,
    },
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  await app.startAllMicroservices();
  await app.listen(httpPort);
  console.log(`🔐 Tariff Service is running on: http://localhost:${httpPort}`);
}
bootstrap();
