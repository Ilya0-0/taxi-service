import { RedisService } from './redis.service';
import { createKeyv } from '@keyv/redis';
import { CacheModule } from '@nestjs/cache-manager';
import { DynamicModule, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({})
export class RedisCacheModule {
	static register(namespace: string): DynamicModule {
		return {
			module: RedisCacheModule,
			imports: [
				CacheModule.registerAsync({
					isGlobal: true,
					imports: [ConfigModule],
					inject: [ConfigService],
					useFactory: (config: ConfigService) => {
						const host = config.get<string>('REDIS_HOST', 'localhost');
						const port = +config.get('REDIS_PORT', 6379);
						return {
							stores: [
								createKeyv(`redis://${host}:${port}`, {
									namespace: namespace,
								}),
							],
						};
					},
				}),
			],
			providers: [RedisService],
			exports: [RedisService, CacheModule],
		};
	}
}
