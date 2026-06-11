import { UsersController } from './users-service.controller';
import { UsersService } from './users-service.service';
import { LoggerModule, Role, SharedDatabaseModule, User } from '@app/shared';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
	controllers: [UsersController],
	providers: [UsersService],
	exports: [UsersService],
	imports: [
		TypeOrmModule.forFeature([User, Role]),
		SharedDatabaseModule,
		LoggerModule,
	],
})
export class UsersModule {}
