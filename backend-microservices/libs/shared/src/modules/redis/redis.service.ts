import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import type { Cache } from 'cache-manager';

@Injectable()
export class RedisService {
	constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) {}

	async get<T>(key: string): Promise<T | undefined> {
		return await this.cache.get<T | undefined>(key);
	}

	async set(key: string, value: any, ttl?: number): Promise<void> {
		await this.cache.set(key, value, ttl);
	}

	async del(key: string): Promise<void> {
		await this.cache.del(key);
	}
}
