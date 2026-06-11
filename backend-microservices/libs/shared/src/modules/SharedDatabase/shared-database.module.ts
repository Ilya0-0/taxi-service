import { typeOrmConfig } from '@app/shared/config';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			envFilePath: '.env',
		}),
		TypeOrmModule.forRootAsync({
			imports: [ConfigModule],
			inject: [ConfigService],
			useFactory: (config: ConfigService) => {
				return {
					...typeOrmConfig(config),
					synchronize: config.get('NODE_ENV') === 'dev',
				};
			},
		}),
	],
	exports: [TypeOrmModule],
})
export class SharedDatabaseModule {}
