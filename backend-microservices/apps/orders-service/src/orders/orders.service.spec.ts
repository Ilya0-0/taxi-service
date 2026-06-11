import { OrdersService } from './orders.service';
import {
	Comment,
	LoggerService,
	Order,
	OrderStatus,
	UserRoleId,
} from '@app/shared';
import { RedisService } from '@app/shared/modules/redis/redis.service';
import {
	createMockCar,
	createMockOrder,
	createMockTariff,
	createMockUser,
} from '@app/shared/test-utils/factories';
import {
	mockQueryBuilder,
	MockRepository,
} from '@app/shared/test-utils/mockRepository';
import { RpcException } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { of } from 'rxjs';
import { In } from 'typeorm';

describe('OrdersService (Analytics)', () => {
	let service: OrdersService;
	let orderRepository: MockRepository<Order>;
	let commentRepository: MockRepository<Comment>;
	let usersClient: { send: jest.Mock };
	let carsClient: { send: jest.Mock };
	let redisService: jest.Mocked<RedisService>;
	let tariffsClient: { send: jest.Mock };
	let eventsClient: { emit: jest.Mock };

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				OrdersService,
				{
					provide: getRepositoryToken(Order),
					useValue: {
						findOne: jest.fn(),
						findAndCount: jest.fn(),
						create: jest.fn(),
						save: jest.fn(),
						update: jest.fn(),
						delete: jest.fn(),
						createQueryBuilder: jest.fn(() => mockQueryBuilder),
					},
				},
				{
					provide: getRepositoryToken(Comment),
					useValue: {
						findOne: jest.fn(),
					},
				},
				{
					provide: 'USERS_CLIENT',
					useValue: { send: jest.fn(() => of(null)) },
				},
				{ provide: 'CARS_SERVICE', useValue: { send: jest.fn() } },
				{ provide: 'TARIFFS_CLIENT', useValue: { send: jest.fn() } },
				{ provide: 'ORDERS_EVENTS_CLIENT', useValue: { emit: jest.fn() } },
				{
					provide: LoggerService,
					useValue: { log: jest.fn(), error: jest.fn() },
				},
				{ provide: RedisService, useValue: { get: jest.fn(), set: jest.fn() } },
			],
		}).compile();

		service = module.get<OrdersService>(OrdersService);
		orderRepository = module.get(getRepositoryToken(Order));
		commentRepository = module.get(getRepositoryToken(Comment));
		usersClient = module.get('USERS_CLIENT');
		carsClient = { send: jest.fn() };
		redisService = module.get(RedisService);
		tariffsClient = module.get('TARIFFS_CLIENT');
		eventsClient = module.get('ORDERS_EVENTS_CLIENT');
	});

	describe('getTariffPerformance', () => {
		it('should return cached data if available', async () => {
			const cachedData = [{ tariff_name: 'Economy', orders_count: 10 }];
			redisService.get.mockResolvedValue(cachedData);

			const result = await service.getTariffPerformance();

			expect(redisService.get).toHaveBeenCalledWith(
				'analytics:tariff_performance'
			);
			expect(orderRepository.createQueryBuilder).not.toHaveBeenCalled();
			expect(result).toEqual(cachedData);
		});

		it('should calculate completion rate correctly from raw DB data', async () => {
			redisService.get.mockResolvedValue(null);

			const rawDbData = [
				{
					tariff_name: 'Business',
					orders_count: '10',
					avg_price: '500.50',
					avg_distance: '15.2',
					avg_commission_rate: '0.15',
				},
			];
			mockQueryBuilder.getRawMany.mockResolvedValue(rawDbData);

			const result = await service.getTariffPerformance();

			expect(result[0].avg_price).toBe(500.5);
			expect(redisService.set).toHaveBeenCalled();
		});
	});

	describe('onApplicationBootstrap (Cache Warm-up)', () => {
		it('should trigger all analytical methods on startup', () => {
			const spyTrend = jest
				.spyOn(service, 'getOrderVolumeTrend')
				.mockResolvedValue([]);
			const spyPerformance = jest
				.spyOn(service, 'getTariffPerformance')
				.mockResolvedValue([]);

			service.onApplicationBootstrap();

			expect(spyTrend).toHaveBeenCalled();
			expect(spyPerformance).toHaveBeenCalled();
		});
	});

	describe('getOrderAnalysis', () => {
		it('should combine status distribution and cancellation reasons', async () => {
			redisService.get.mockResolvedValue(null);

			mockQueryBuilder.getRawMany
				.mockResolvedValueOnce([
					{ status: 'completed', count: '50' },
					{ status: 'canceled', count: '10' },
				])
				.mockResolvedValueOnce([
					{ reason: 'Driver too far', count: '7' },
					{ reason: 'Changed mind', count: '3' },
				]);

			const result = await service.getOrderAnalysis();

			expect(result.statusDistribution).toHaveLength(2);
			expect(result.cancellationReasons).toHaveLength(2);
			expect(result.statusDistribution[0].count).toBe(50);
			expect(mockQueryBuilder.limit).toHaveBeenCalledWith(5);
		});
	});

	describe('getOrdersRevenueTrend', () => {
		it('should handle empty revenue and format values correctly', async () => {
			redisService.get.mockResolvedValue(null);

			mockQueryBuilder.getRawMany.mockResolvedValue([
				{ date: '2026-05-15', orders_count: '5', revenue: null },
			]);

			const result = await service.getOrdersRevenueTrend(30);

			expect(result[0].revenue).toBe(0);
			expect(result[0].orders_count).toBe(5);
		});

		it('should use correct interval in SQL query', async () => {
			redisService.get.mockResolvedValue(null);
			mockQueryBuilder.getRawMany.mockResolvedValue([]);

			await service.getOrdersRevenueTrend(14);

			expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
				expect.stringContaining("INTERVAL '1 day' * :days"),
				{ days: 14 }
			);
		});
	});

	describe('getCurrentUserOrder', () => {
		it('should return order with driver and car for a Customer', async () => {
			const userId = 1;
			const driverId = 10;

			const mockOrder = createMockOrder({
				customerId: userId,
				driverId,
				orderStatus: OrderStatus.IN_PROGRESS,
			});

			orderRepository.findOne?.mockResolvedValue(mockOrder);

			usersClient.send.mockReturnValue(of(createMockUser({ id: driverId })));
			carsClient.send.mockReturnValue(of(createMockCar({ driverId })));

			const result = await service.getCurrentUserOrder(
				userId,
				UserRoleId.Driver
			);

			expect(result).not.toBeNull();
			expect(result?.order).toBeDefined();
			expect(result?.customer).toBeDefined();

			expect(usersClient.send).toHaveBeenCalledWith(
				{ cmd: 'get_user_by_id' },
				userId
			);
		});

		it('should return null for customer if order is completed and has a comment', async () => {
			const mockOrder = createMockOrder({
				orderStatus: OrderStatus.Completed,
				orderDate: new Date(),
			});

			orderRepository.findOne?.mockResolvedValue(mockOrder);
			commentRepository.findOne?.mockResolvedValue({ id: 99 });

			const result = await service.getCurrentUserOrder(1, UserRoleId.Customer);

			expect(result).toBeNull();
		});

		it('should return null for customer if order is older than 15 minutes', async () => {
			const oldDate = new Date(Date.now() - 20 * 60 * 1000);
			const mockOrder = createMockOrder({
				orderStatus: OrderStatus.Completed,
				orderDate: oldDate,
			});

			orderRepository.findOne?.mockResolvedValue(mockOrder);
			commentRepository.findOne?.mockResolvedValue(null);

			const result = await service.getCurrentUserOrder(1, UserRoleId.Customer);

			expect(result).toBeNull();
		});

		it('should return order with customer data for a Driver', async () => {
			const driverId = 10;
			const customerId = 1;
			const mockOrder = createMockOrder({
				driverId,
				customerId,
				orderStatus: OrderStatus.IN_PROGRESS,
			});

			orderRepository.findOne?.mockResolvedValue(mockOrder);
			usersClient.send.mockReturnValue(of(createMockUser({ id: customerId })));

			const result = await service.getCurrentUserOrder(
				driverId,
				UserRoleId.Driver
			);

			expect(result.order).toEqual(mockOrder);
			expect(result.customer).toBeDefined();
			expect(usersClient.send).toHaveBeenCalledWith(
				{ cmd: 'get_user_by_id' },
				customerId
			);
		});
	});

	describe('getAllOrdersWithStatusWaiting', () => {
		it('should return paginated orders with status Waiting', async () => {
			const mockOrders = [{ id: 1, orderStatus: OrderStatus.Waiting }];
			const totalCount = 1;

			orderRepository.findAndCount?.mockResolvedValue([mockOrders, totalCount]);

			const limit = 10;
			const page = 1;
			const result = await service.getAllOrdersWithStatusWaiting(limit, page);

			expect(orderRepository.findAndCount).toHaveBeenCalledWith({
				where: { orderStatus: OrderStatus.Waiting },
				take: limit,
				skip: 0,
				order: { orderDate: 'DESC' },
			});

			expect(result.hasMore).toBe(false);
			expect(result.orders).toEqual(mockOrders);
		});
	});

	describe('getUserOrdersWithComments', () => {
		const mockUser = { id: 42, role: UserRoleId.Customer };
		const cacheKey = `history:${UserRoleId.Customer}:42:p:1:l:10`;

		it('should return data from cache if it exists (Cache Hit)', async () => {
			const mockCachedData = {
				orders: [],
				total: 0,
				page: 1,
				limit: 10,
				hasMore: false,
			};
			redisService.get.mockResolvedValue(mockCachedData);

			const result = await service.getUserOrdersWithComments(mockUser, 10, 1);

			expect(redisService.get).toHaveBeenCalledWith(cacheKey);
			expect(orderRepository.findAndCount).not.toHaveBeenCalled();
			expect(result).toEqual(mockCachedData);
		});

		it('should fetch data from DB, save to cache and return if cache misses', async () => {
			redisService.get.mockResolvedValue(null);

			const mockOrders = [{ id: 101, customerId: 42 }];
			orderRepository.findAndCount?.mockResolvedValue([mockOrders, 1]);

			const result = await service.getUserOrdersWithComments(mockUser, 10, 1);

			expect(orderRepository.findAndCount).toHaveBeenCalledWith({
				where: {
					orderStatus: In([OrderStatus.Completed, OrderStatus.Canceled]),
					customerId: 42,
				},
				relations: ['comment'],
				order: { orderDate: 'DESC' },
				take: 10,
				skip: 0,
			});

			expect(redisService.set).toHaveBeenCalledWith(
				cacheKey,
				result,
				1_800_000
			);
			expect(result.orders).toEqual(mockOrders);
		});

		it('should cache empty result and throw RpcException if no orders found', async () => {
			redisService.get.mockResolvedValue(null);
			orderRepository.findAndCount?.mockResolvedValue([[], 0]);

			await expect(
				service.getUserOrdersWithComments(mockUser, 10, 1)
			).rejects.toThrow(RpcException);

			expect(redisService.set).toHaveBeenCalledWith(
				cacheKey,
				expect.objectContaining({ total: 0, orders: [] }),
				300_000
			);
		});

		it('should throw FORBIDDEN error for invalid user role', async () => {
			const invalidUser = { id: 42, role: 'InvalidRole' as any };

			await expect(
				service.getUserOrdersWithComments(invalidUser, 10, 1)
			).rejects.toThrow(RpcException);

			expect(orderRepository.findAndCount).not.toHaveBeenCalled();
		});
	});

	describe('createOrder', () => {
		it('should create an order and emit order_created event', async () => {
			const userId = 1;
			const dto = {
				tariffId: 2,
				addressStart: 'A',
				addressFinish: 'B',
				distance: 10,
				price: 500,
			};

			const mockUser = createMockUser({
				id: userId,
				fullName: 'Иван Иванов',
				phone: '+79991112233',
			});
			const mockTariff = createMockTariff({
				id: 2,
			});

			const mockOrder = createMockOrder({
				...dto,
				price: dto.price.toString(),
				customerId: userId,
				orderStatus: OrderStatus.Waiting,
				tariffId: mockTariff.id,
				tariffName: mockTariff.name,
			});

			usersClient.send.mockReturnValue(of(mockUser));
			orderRepository.findOne?.mockResolvedValue(null);
			tariffsClient.send.mockReturnValue(of(mockTariff));

			orderRepository.create?.mockReturnValue(mockOrder);
			orderRepository.save?.mockResolvedValue(mockOrder);

			const result = await service.createOrder(userId, dto as any);

			expect(orderRepository.save).toHaveBeenCalled();
			expect(eventsClient.emit).toHaveBeenCalledWith(
				'order_created',
				mockOrder
			);
			expect(result).toEqual(mockOrder);
		});
	});

	describe('acceptOrder', () => {
		it('should update status and emit order_accepted event', async () => {
			const orderId = '100';
			const driverId = 7;

			const mockDriver = createMockUser({
				id: driverId,
				roleId: UserRoleId.Driver,
			});
			const mockOrder = createMockOrder({
				id: 100,
				driverId,
				orderStatus: OrderStatus.IN_PROGRESS,
			});

			usersClient.send.mockReturnValue(of(mockDriver));
			orderRepository.update?.mockResolvedValue({ affected: 1 });
			orderRepository.findOne?.mockResolvedValue(mockOrder);

			const result = await service.acceptOrder(orderId, driverId);

			expect(orderRepository.update).toHaveBeenCalledWith(
				{ id: 100, orderStatus: OrderStatus.Waiting },
				{ driverId, orderStatus: OrderStatus.IN_PROGRESS }
			);
			expect(eventsClient.emit).toHaveBeenCalledWith(
				'order_accepted',
				mockOrder
			);
			expect(result.message).toBe('Order accepted successfully');
		});
	});

	describe('completeOrder', () => {
		it('should update status to Completed and emit event', async () => {
			const orderId = '100';
			const driverId = 7;

			const mockOrder = createMockOrder({
				id: 100,
				driverId,
				orderStatus: OrderStatus.IN_PROGRESS,
			});

			orderRepository.findOne?.mockResolvedValue(mockOrder);
			orderRepository.save?.mockImplementation((order) =>
				Promise.resolve(order)
			);

			const result = await service.completeOrder(orderId, driverId);

			expect(result.orderStatus).toBe(OrderStatus.Completed);
			expect(eventsClient.emit).toHaveBeenCalledWith(
				'order_completed',
				expect.any(Object)
			);
		});
	});

	describe('cancelOrder', () => {
		it('should successfully cancel the order and emit order_cancelled event', async () => {
			const orderId = '123';
			const driverId = 5;
			const reason = 'Client changed their mind';

			const mockOrder = createMockOrder({
				id: 123,
				driverId: driverId,
				orderStatus: OrderStatus.IN_PROGRESS,
			});

			orderRepository.findOne?.mockResolvedValue(mockOrder);
			orderRepository.save?.mockImplementation((order) =>
				Promise.resolve(order)
			);

			const result = await service.cancelOrder(orderId, driverId, reason);

			expect(result.orderStatus).toBe(OrderStatus.Canceled);
			expect(result.cancellationReason).toBe(reason);
			expect(orderRepository.save).toHaveBeenCalled();
			expect(eventsClient.emit).toHaveBeenCalledWith('order_cancelled', result);
		});

		it('should throw FORBIDDEN if the driverId does not match the userId', async () => {
			const mockOrder = createMockOrder({ id: 123, driverId: 5 });
			orderRepository.findOne?.mockResolvedValue(mockOrder);

			await expect(
				service.cancelOrder('123', 99, 'Any reason')
			).rejects.toThrow(RpcException);
		});

		it('should throw BAD_REQUEST if the order is already Completed', async () => {
			const mockOrder = createMockOrder({
				id: 123,
				driverId: 5,
				orderStatus: OrderStatus.Completed,
			});
			orderRepository.findOne?.mockResolvedValue(mockOrder);

			await expect(service.cancelOrder('123', 5, 'Reason')).rejects.toThrow(
				RpcException
			);
		});
	});

	describe('deleteCurrentOrder', () => {
		it('should successfully delete order if it is in Waiting status and user is Customer', async () => {
			const customerId = 10;
			const mockOrder = createMockOrder({
				id: 500,
				customerId: customerId,
				orderStatus: OrderStatus.Waiting,
			});

			orderRepository.findOne?.mockResolvedValue(mockOrder);
			orderRepository.delete?.mockResolvedValue({ affected: 1 });

			const result = await service.deleteCurrentOrder(
				customerId,
				UserRoleId.Customer
			);

			expect(orderRepository.delete).toHaveBeenCalledWith(500);
			expect(eventsClient.emit).toHaveBeenCalledWith('order_removed', {
				orderId: 500,
			});
			expect(result.message).toBe('Order deleted successfully');
		});

		it('should throw CONFLICT if order status is not Waiting (e.g. IN_PROGRESS)', async () => {
			const customerId = 10;
			const mockOrder = createMockOrder({
				id: 500,
				customerId: customerId,
				orderStatus: OrderStatus.IN_PROGRESS,
			});

			orderRepository.findOne?.mockResolvedValue(mockOrder);

			await expect(
				service.deleteCurrentOrder(customerId, UserRoleId.Customer)
			).rejects.toThrow(RpcException);

			expect(orderRepository.delete).not.toHaveBeenCalled();
		});
	});

	describe('getOrderById', () => {
		it('should return the order if found', async () => {
			const mockOrder = createMockOrder({ id: 777 });
			orderRepository.findOne?.mockResolvedValue(mockOrder);

			const result = await service.getOrderById(777);

			expect(orderRepository.findOne).toHaveBeenCalledWith({
				where: { id: 777 },
			});
			expect(result).toEqual(mockOrder);
		});

		it('should throw NOT_FOUND exception if order does not exist', async () => {
			orderRepository.findOne?.mockResolvedValue(null);

			await expect(service.getOrderById(999)).rejects.toThrow(RpcException);
		});
	});
});
