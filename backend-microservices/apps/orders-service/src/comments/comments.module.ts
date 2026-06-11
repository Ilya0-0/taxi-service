import { CommentsController } from './comments.controller';
import { CommentsService } from './comments.service';
import { Comment, Order } from '@app/shared';
import { LoggerModule } from '@app/shared/modules';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
	controllers: [CommentsController],
	providers: [CommentsService],
	exports: [CommentsService],
	imports: [
		TypeOrmModule.forFeature([Comment, Order]),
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
		LoggerModule,
	],
})
export class CommentsModule {}
