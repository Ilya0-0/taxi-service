import { FeedbacksService } from './feedbacks-service.service';
import {
	CARS_SERVICE_INJ_KEY,
	Feedback,
	LoggerService,
	Outbox,
	PendingCar,
} from '@app/shared';
import { RedisService } from '@app/shared/modules/redis/redis.service';
import {
	createMockFeedback,
	createMockPendingCar,
} from '@app/shared/test-utils/factories';
import {
	mockDataSource,
	mockQueryRunner,
	MockRepository,
} from '@app/shared/test-utils/mockRepository';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

describe('FeedbacksService', () => {
	let service: FeedbacksService;
	let feedbackRepository: MockRepository<Feedback>;
	let redisService: jest.Mocked<RedisService>;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				FeedbacksService,
				{
					provide: getRepositoryToken(Feedback),
					useFactory: () => ({
						find: jest.fn(),
						findAndCount: jest.fn(),
						findOne: jest.fn(),
						merge: jest.fn(),
						save: jest.fn(),
						remove: jest.fn(),
						update: jest.fn(),
					}),
				},
				{
					provide: getRepositoryToken(PendingCar),
					useFactory: () => ({
						find: jest.fn(),
						findOne: jest.fn(),
						update: jest.fn(),
						remove: jest.fn(),
					}),
				},
				{ provide: getRepositoryToken(Outbox), useFactory: () => ({}) },
				{
					provide: LoggerService,
					useValue: { error: jest.fn(), log: jest.fn() },
				},
				{ provide: RedisService, useValue: { get: jest.fn(), set: jest.fn() } },
				{ provide: DataSource, useValue: mockDataSource },
				{ provide: CARS_SERVICE_INJ_KEY, useValue: { emit: jest.fn() } },
			],
		}).compile();

		service = module.get<FeedbacksService>(FeedbacksService);
		feedbackRepository = module.get(getRepositoryToken(Feedback));
		redisService = module.get(RedisService);
	});

	describe('accept (Transactions & Outbox)', () => {
		it('should successfully accept feedback within a transaction', async () => {
			const mockCar = createMockPendingCar();
			const mockFeedback = createMockFeedback({ pendingCar: mockCar });

			mockQueryRunner.manager.findOne.mockResolvedValue(mockFeedback);
			mockQueryRunner.manager.create.mockReturnValue({
				type: 'feedback_accepted',
			});

			const result = await service.accept(1);

			expect(mockQueryRunner.connect).toHaveBeenCalled();
			expect(mockQueryRunner.startTransaction).toHaveBeenCalled();

			expect(mockQueryRunner.manager.save).toHaveBeenCalled();
			expect(mockQueryRunner.manager.remove).toHaveBeenCalledTimes(2);

			expect(mockQueryRunner.commitTransaction).toHaveBeenCalled();
			expect(mockQueryRunner.release).toHaveBeenCalled();
			expect(result.status).toBe('processed_and_queued');
		});

		it('should rollback transaction on error', async () => {
			mockQueryRunner.manager.findOne.mockRejectedValue(new Error('DB Error'));

			await expect(service.accept(1)).rejects.toThrow();

			expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalled();
			expect(mockQueryRunner.release).toHaveBeenCalled();
		});
	});

	describe('Caching Logic', () => {
		it('should return cached data if available', async () => {
			const cachedResult = {
				pinnedFeedbacks: [],
				otherFeedbacks: [],
				count: 0,
			};
			redisService.get.mockResolvedValue(cachedResult);

			const result = await service.getAllFeedbacks({ page: 1, limit: 10 });

			expect(result).toEqual(cachedResult);
			expect(feedbackRepository.find).not.toHaveBeenCalled();
		});

		it('should invalidate cache (versioning) on update', async () => {
			const mockFeedback = createMockFeedback();
			feedbackRepository.findOne?.mockResolvedValue(mockFeedback);
			feedbackRepository.save?.mockResolvedValue(mockFeedback);

			await service.update(1, { isPinned: true });

			expect(redisService.set).toHaveBeenCalledWith(
				expect.stringContaining('version'),
				expect.any(String)
			);
		});
	});
});
