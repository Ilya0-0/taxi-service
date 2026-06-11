import { TariffsController } from './tariffs-service.controller';
import { TariffsService } from './tariffs-service.service';
import {
	LoggerModule,
	RedisCacheModule,
	SharedDatabaseModule,
	Tariff,
} from '@app/shared';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
	controllers: [TariffsController],
	providers: [TariffsService],
	exports: [TariffsService],
	imports: [
		TypeOrmModule.forFeature([Tariff]),
		SharedDatabaseModule,
		RedisCacheModule.register('tariff'),
		LoggerModule,
	],
})
export class TariffsModule {}
