import {
	Car,
	Comment,
	Feedback,
	Order,
	Outbox,
	PendingCar,
	Role,
	Tariff,
	User,
} from '../entities';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const typeOrmConfig = (config: ConfigService): TypeOrmModuleOptions => ({
	type: 'postgres',
	host: config.get<string>('DB_HOST'),
	port: parseInt(config.get<string>('DB_PORT') || '5432', 10),
	username: config.get<string>('DB_USERNAME'),
	password: config.get<string>('DB_PASSWORD')?.toString(),
	database: config.get<string>('DB_NAME'),
	entities: [Role, User, Tariff],
	synchronize: false,
	autoLoadEntities: true,
});

export const feedbackTypeOrmConfig = (
	config: ConfigService
): TypeOrmModuleOptions => ({
	type: 'postgres',
	host: config.get<string>('FEEDBACK_DB_HOST'),
	port: parseInt(config.get<string>('FEEDBACK_DB_PORT') || '5432', 10),
	username: config.get<string>('FEEDBACK_DB_USERNAME'),
	password: config.get<string>('FEEDBACK_DB_PASSWORD'),
	database: config.get<string>('FEEDBACK_DB_NAME'),
	entities: [Feedback, PendingCar, Outbox],
	synchronize: false,
	autoLoadEntities: true,
});

export const carsTypeOrmConfig = (
	config: ConfigService
): TypeOrmModuleOptions => ({
	type: 'postgres',
	host: config.get<string>('CAR_DB_HOST'),
	port: parseInt(config.get<string>('CAR_DB_PORT') || '5432', 10),
	username: config.get<string>('CAR_DB_USERNAME'),
	password: config.get<string>('CAR_DB_PASSWORD'),
	database: config.get<string>('CAR_DB_NAME'),
	entities: [Car],
	synchronize: false,
	autoLoadEntities: true,
});

export const ordersTypeormconfig = (
	config: ConfigService
): TypeOrmModuleOptions => ({
	type: 'postgres',
	host: config.get<string>('ORDER_DB_HOST'),
	port: parseInt(config.get<string>('ORDER_DB_PORT') || '5432', 10),
	username: config.get<string>('ORDER_DB_USERNAME'),
	password: config.get<string>('ORDER_DB_PASSWORD'),
	database: config.get<string>('ORDER_DB_NAME'),
	entities: [Order, Comment],
	synchronize: false,
	autoLoadEntities: true,
});
