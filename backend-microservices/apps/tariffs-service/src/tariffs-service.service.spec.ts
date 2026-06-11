import { CACHE_TARIFFS_KEY } from '../constants/cache';
import { TariffsService } from './tariffs-service.service';
import { AppErrors, LoggerService, Tariff } from '@app/shared';
import { CreateTariffDto } from '@app/shared/dtos';
import { RedisService } from '@app/shared/modules/redis/redis.service';
import { createMockTariff } from '@app/shared/test-utils/factories';
import { MockRepository } from '@app/shared/test-utils/mockRepository';
import { HttpStatus } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

describe('TariffsService', () => {
	let service: TariffsService;
	let tariffRepository: MockRepository<Tariff>;
	let redisService: jest.Mocked<RedisService>;

	const mockLogger = {
		log: jest.fn(),
		error: jest.fn(),
	};

	const mockRedis = {
		get: jest.fn(),
		set: jest.fn(),
		del: jest.fn(),
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				TariffsService,
				{
					provide: getRepositoryToken(Tariff),
					useFactory: () => ({
						find: jest.fn(),
						findOne: jest.fn(),
						findOneBy: jest.fn(),
						create: jest.fn(),
						save: jest.fn(),
						merge: jest.fn(),
						delete: jest.fn(),
					}),
				},
				{ provide: LoggerService, useValue: mockLogger },
				{ provide: RedisService, useValue: mockRedis },
			],
		}).compile();

		service = module.get<TariffsService>(TariffsService);
		tariffRepository = module.get(getRepositoryToken(Tariff));
		redisService = module.get(RedisService);
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	describe('getAllTariffs', () => {
		it('should return cached tariffs if they exist in Redis', async () => {
			const mockTariffs = [createMockTariff(), createMockTariff()];
			redisService.get.mockResolvedValue(mockTariffs);

			const result = await service.getAllTariffs();

			expect(redisService.get).toHaveBeenCalledWith(CACHE_TARIFFS_KEY);
			expect(tariffRepository.find).not.toHaveBeenCalled();
			expect(result).toEqual(mockTariffs);
		});

		it('should fetch from DB and save to Redis if cache is empty', async () => {
			const mockTariffs = [createMockTariff()];
			redisService.get.mockResolvedValue(null);
			tariffRepository.find?.mockResolvedValue(mockTariffs);

			const result = await service.getAllTariffs();

			expect(tariffRepository.find).toHaveBeenCalled();
			expect(redisService.set).toHaveBeenCalledWith(
				CACHE_TARIFFS_KEY,
				mockTariffs
			);
			expect(result).toEqual(mockTariffs);
		});

		it('should throw RpcException if no tariffs found in DB', async () => {
			redisService.get.mockResolvedValue(null);
			tariffRepository.find?.mockResolvedValue([]);

			await expect(service.getAllTariffs()).rejects.toThrow(RpcException);
			expect(mockLogger.error).toHaveBeenCalled();
		});
	});

	describe('createTariff', () => {
		it('should create a tariff and invalidate cache', async () => {
			const dto: CreateTariffDto = {
				name: 'Business',
				minPrice: 500,
				commissionRate: 0.2,
			};
			const savedTariff = createMockTariff(dto);

			tariffRepository.findOne?.mockResolvedValue(null);
			tariffRepository.create?.mockReturnValue(savedTariff);
			tariffRepository.save?.mockResolvedValue(savedTariff);

			const result = await service.createTariff(dto);

			expect(tariffRepository.save).toHaveBeenCalled();
			expect(redisService.del).toHaveBeenCalledWith(CACHE_TARIFFS_KEY);
			expect(result).toEqual(savedTariff);
		});

		it('should throw Conflict exception if tariff name exists', async () => {
			tariffRepository.findOne?.mockResolvedValue(createMockTariff());

			await expect(
				service.createTariff({ name: 'Economy' } as CreateTariffDto)
			).rejects.toThrow(
				new RpcException({
					statusCode: HttpStatus.CONFLICT,
					message: AppErrors.TARIFF_ALREADY_EXISTS,
				})
			);
		});
	});

	describe('deleteTariff', () => {
		it('should delete tariff and invalidate cache', async () => {
			tariffRepository.delete?.mockResolvedValue({ raw: 1, affected: 1 });

			await service.deleteTariff(1 as any, 123);

			expect(tariffRepository.delete).toHaveBeenCalledWith(1);
			expect(redisService.del).toHaveBeenCalledWith(CACHE_TARIFFS_KEY);
		});

		it('should throw NotFound if nothing deleted', async () => {
			tariffRepository.delete?.mockResolvedValue({ raw: 0, affected: 0 });

			await expect(service.deleteTariff(99 as any, 123)).rejects.toThrow(
				RpcException
			);
		});
	});
});
