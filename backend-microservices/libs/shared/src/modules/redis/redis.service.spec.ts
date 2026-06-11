import { RedisService } from './redis.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Test, TestingModule } from '@nestjs/testing';

describe('RedisService', () => {
	let service: RedisService;
	let cacheManager: any;

	const mockCacheManager = {
		get: jest.fn(),
		set: jest.fn(),
		del: jest.fn(),
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				RedisService,
				{
					provide: CACHE_MANAGER,
					useValue: mockCacheManager,
				},
			],
		}).compile();

		service = module.get<RedisService>(RedisService);
		cacheManager = module.get(CACHE_MANAGER);
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	describe('get', () => {
		it('should call cache.get with correct key', async () => {
			const key = 'test-key';
			const expectedValue = { id: 1, name: 'Test' };

			mockCacheManager.get.mockResolvedValue(expectedValue);

			const result = await service.get(key);

			expect(cacheManager.get).toHaveBeenCalledWith(key);
			expect(result).toEqual(expectedValue);
		});

		it('should return undefined if key not found', async () => {
			mockCacheManager.get.mockResolvedValue(undefined);

			const result = await service.get('non-existent');

			expect(result).toBeUndefined();
		});
	});

	describe('set', () => {
		it('should call cache.set with key, value and ttl', async () => {
			const key = 'test-key';
			const value = 'test-value';
			const ttl = 3600;

			await service.set(key, value, ttl);

			expect(cacheManager.set).toHaveBeenCalledWith(key, value, ttl);
		});

		it('should call cache.set without ttl if not provided', async () => {
			const key = 'test-key';
			const value = 'test-value';

			await service.set(key, value);

			expect(cacheManager.set).toHaveBeenCalledWith(key, value, undefined);
		});
	});

	describe('del', () => {
		it('should call cache.del with correct key', async () => {
			const key = 'test-key';

			await service.del(key);

			expect(cacheManager.del).toHaveBeenCalledWith(key);
		});
	});
});
