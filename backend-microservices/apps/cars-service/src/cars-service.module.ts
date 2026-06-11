import { CarsController } from './cars-service.controller';
import { CarsService } from './cars-service.service';
import {
	Car,
	carsTypeOrmConfig,
	LoggerModule,
	RedisCacheModule,
} from '@app/shared';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
	controllers: [CarsController],
	providers: [CarsService],
	exports: [CarsService],
	imports: [
		ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
		TypeOrmModule.forFeature([Car]),
		LoggerModule,
		ClientsModule.registerAsync([
			{
				inject: [ConfigService],
				name: 'USERS_CLIENT',
				useFactory: (config: ConfigService) => ({
					transport: Transport.TCP,
					options: { host: 'localhost', port: +config.get('USERS_PORT_TCP') },
				}),
			},
		]),
		RedisCacheModule.register('cars'),
		TypeOrmModule.forRootAsync({
			useFactory: (config: ConfigService) => ({
				...carsTypeOrmConfig(config),
				synchronize: config.get('NODE_ENV') === 'dev',
			}),
			inject: [ConfigService],
		}),
	],
})
export class CarsModule {}
