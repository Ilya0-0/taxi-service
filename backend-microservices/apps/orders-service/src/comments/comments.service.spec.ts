import { CommentsService } from './comments.service';
import { Comment, LoggerService, Order } from '@app/shared';
import {
	createMockComment,
	createMockOrder,
	createMockUser,
} from '@app/shared/test-utils/factories';
import { MockRepository } from '@app/shared/test-utils/mockRepository';
import { RpcException } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { of } from 'rxjs';

describe('CommentsService', () => {
	let service: CommentsService;
	let commentRepository: MockRepository<Comment>;
	let orderRepository: MockRepository<Order>;
	let usersClient: { send: jest.Mock };

	beforeEach(async () => {
		usersClient = { send: jest.fn() };

		const module: TestingModule = await Test.createTestingModule({
			providers: [
				CommentsService,
				{
					provide: getRepositoryToken(Comment),
					useFactory: () => ({
						findOneBy: jest.fn(),
						findAndCount: jest.fn(),
						create: jest.fn(),
						save: jest.fn(),
						delete: jest.fn(),
					}),
				},
				{
					provide: getRepositoryToken(Order),
					useFactory: () => ({
						findOneBy: jest.fn(),
					}),
				},
				{
					provide: LoggerService,
					useValue: { error: jest.fn(), log: jest.fn() },
				},
				{ provide: 'USERS_CLIENT', useValue: usersClient },
			],
		}).compile();

		service = module.get<CommentsService>(CommentsService);
		commentRepository = module.get(getRepositoryToken(Comment));
		orderRepository = module.get(getRepositoryToken(Order));
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	describe('create', () => {
		it('should create a comment if order exists and has no comment', async () => {
			const mockOrder = createMockOrder({ id: 10 });
			const dto = { textComment: 'Excellent service!' };
			const mockComment = createMockComment({ ...dto, orderId: 10 });

			orderRepository.findOneBy?.mockResolvedValue(mockOrder);
			commentRepository.findOneBy?.mockResolvedValue(null);
			commentRepository.create?.mockReturnValue(mockComment);
			commentRepository.save?.mockResolvedValue(mockComment);

			const result = await service.create(10, dto);

			expect(orderRepository.findOneBy).toHaveBeenCalledWith({ id: 10 });
			expect(commentRepository.save).toHaveBeenCalled();
			expect(result.textComment).toBe(dto.textComment);
		});

		it('should throw RpcException if comment already exists', async () => {
			orderRepository.findOneBy?.mockResolvedValue(createMockOrder());
			commentRepository.findOneBy?.mockResolvedValue(createMockComment());

			await expect(service.create(1, { textComment: 'Hi' })).rejects.toThrow(
				RpcException
			);
		});
	});

	describe('getAllCommentsWithDetails (Aggregation)', () => {
		it('should enrich comments with user data from Users microservice', async () => {
			const customerId = 1;
			const driverId = 2;
			const mockOrder = createMockOrder({ customerId, driverId });
			const mockComments = [createMockComment({ order: mockOrder })];

			commentRepository.findAndCount?.mockResolvedValue([mockComments, 1]);

			const mockUsers = [
				createMockUser({ id: customerId, email: 'customer@test.com' }),
				createMockUser({ id: driverId, email: 'driver@test.com' }),
			];
			usersClient.send.mockReturnValue(of(mockUsers));

			const result = await service.getAllCommentsWithDetails();

			expect(usersClient.send).toHaveBeenCalledWith(
				{ cmd: 'get_users_by_ids' },
				expect.arrayContaining([customerId, driverId])
			);

			const enrichedOrder = result.comments[0].order;
			expect(enrichedOrder?.customer?.id).toBe(customerId);
			expect(enrichedOrder?.driver?.id).toBe(driverId);
		});

		it('should return comments even if Users microservice fails', async () => {
			commentRepository.findAndCount?.mockResolvedValue([
				[createMockComment()],
				1,
			]);
			usersClient.send.mockReturnValue(of([]));

			const result = await service.getAllCommentsWithDetails();

			expect(result.comments).toBeDefined();
			expect(result.total).toBe(1);
		});
	});
});
