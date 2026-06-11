import {
	AppErrors,
	AppLogs,
	Car,
	Comment,
	ICancellationReasonRaw,
	IOrdersByTariffRaw,
	IOrdersRevenueTrendRaw,
	IOrderVolumeTrendRaw,
	IStatusDistributionRaw,
	ITariffPerformanceRaw,
	LoggerService,
	Order,
	OrderStatus,
	Tariff,
	User,
	UserRoleId,
} from '@app/shared';
import { CreateOrderDto } from '@app/shared/dtos';
import { RedisService } from '@app/shared/modules/redis/redis.service';
import {
	HttpStatus,
	Inject,
	Injectable,
	OnApplicationBootstrap,
} from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { firstValueFrom } from 'rxjs';
import { In, Repository } from 'typeorm';

export interface OrdersHistory {
	orders: Order[];
	total: number;
	page: number;
	limit: number;
	hasMore: boolean;
}

@Injectable()
export class OrdersService implements OnApplicationBootstrap {
	constructor(
		@InjectRepository(Order) private orderRepository: Repository<Order>,
		@InjectRepository(Comment) private commentRepository: Repository<Comment>,
		@Inject('USERS_CLIENT') private usersClient: ClientProxy,
		@Inject('CARS_SERVICE') private carsClient: ClientProxy,
		@Inject('TARIFFS_CLIENT') private tariffsClient: ClientProxy,
		@Inject('ORDERS_EVENTS_CLIENT') private eventsClient: ClientProxy,
		private readonly redis: RedisService,
		private logger: LoggerService
	) {}

	onApplicationBootstrap() {
		this.warmUpCache().catch((err) =>
			this.logger.error('Cache warm-up failed', err)
		);
	}

	private async warmUpCache() {
		this.logger.log('Starting analytics cache warm-up...');

		await Promise.all([
			this.getTariffPerformance(),
			this.getOrderVolumeTrend(7),
			this.getOrderVolumeTrend(14),
			this.getOrderVolumeTrend(30),
			this.getOrderVolumeTrend(90),
			this.getOrdersByTariff(),
			this.getOrderAnalysis(),
			this.getOrdersRevenueTrend(30),
		]);

		this.logger.log('Analytics cache warm-up completed');
	}

	async getTariffPerformance() {
		const cacheKey = 'analytics:tariff_performance';

		const cached = await this.redis.get<ITariffPerformanceRaw[]>(cacheKey);
		if (cached) return cached;

		const rawData = await this.orderRepository
			.createQueryBuilder('order')
			.select([
				'order.tariffName AS tariff_name',
				'COUNT(order.id) AS orders_count',
				'AVG(order.price) AS avg_price',
				'AVG(order.distance) AS avg_distance',
				'AVG(order.tariffCommissionRate) AS avg_commission_rate',
				`COUNT(CASE WHEN order.orderStatus = 'completed' THEN 1 END) AS completed_count`,
			])
			.groupBy('order.tariffName')
			.getRawMany<ITariffPerformanceRaw>();

		const result = rawData.map((item) => {
			const totalCount = Number(item.orders_count);
			const completedCount = Number(item.completed_count);
			const completionRate = totalCount > 0 ? completedCount / totalCount : 0;

			return {
				tariff_name: item.tariff_name,
				orders_count: totalCount,
				avg_price: parseFloat(item.avg_price),
				avg_distance: parseFloat(item.avg_distance),
				avg_commission_rate: parseFloat(item.avg_commission_rate),
				completion_rate: parseFloat(completionRate.toFixed(4)),
			};
		});

		await this.redis.set(cacheKey, result, 1_800_000); // 30 минут

		return result;
	}

	async getOrderVolumeTrend(days: number = 30) {
		const cacheKey = `analytics:order_volume_trend:${days}`;

		const cached = await this.redis.get(cacheKey);
		if (cached) return cached;

		const data = await this.orderRepository
			.createQueryBuilder('order')
			.select([
				"DATE_TRUNC('day', order.orderDate) AS date",
				'COUNT(order.id) AS orders_count',
			])
			.where('order.orderStatus = :status', { status: OrderStatus.Completed })
			.andWhere("order.orderDate >= NOW() - INTERVAL '1 day' * :days", {
				days,
			})
			.groupBy("DATE_TRUNC('day', order.orderDate)")
			.orderBy('date', 'ASC')
			.getRawMany<IOrderVolumeTrendRaw>();

		const result = data.map((item) => ({
			date: item.date,
			orders_count: Number(item.orders_count),
		}));

		await this.redis.set(cacheKey, result, 1_800_000);
		return result;
	}

	async getOrdersByTariff() {
		const cacheKey = 'analytics:orders_by_tariff';

		const cached = await this.redis.get(cacheKey);
		if (cached) return cached;

		const data = await this.orderRepository
			.createQueryBuilder('order')
			.select([
				'order.tariffName AS tariff_name',
				'COUNT(order.id) AS orders_count',
				'AVG(order.price) AS avg_price',
			])
			.where('order.orderStatus = :status', { status: OrderStatus.Completed })
			.groupBy('order.tariffName')
			.orderBy('orders_count', 'DESC')
			.getRawMany<IOrdersByTariffRaw>();

		const result = data.map((item) => ({
			tariff_name: item.tariff_name,
			orders_count: Number(item.orders_count),
			avg_price: parseFloat(item.avg_price || '0').toFixed(2),
		}));

		await this.redis.set(cacheKey, result, 1_800_000);
		return result;
	}

	async getOrderAnalysis() {
		const cacheKey = 'analytics:order_analysis';

		const cached = await this.redis.get(cacheKey);
		if (cached) return cached;

		const [statusData, reasonData] = await Promise.all([
			this.orderRepository
				.createQueryBuilder('order')
				.select(['order.orderStatus AS status', 'COUNT(order.id) AS count'])
				.groupBy('order.orderStatus')
				.getRawMany<IStatusDistributionRaw>(),

			this.orderRepository
				.createQueryBuilder('order')
				.select([
					'order.cancellationReason AS reason',
					'COUNT(order.id) AS count',
				])
				.where('order.orderStatus = :status', { status: OrderStatus.Canceled })
				.andWhere('order.cancellationReason IS NOT NULL')
				.groupBy('order.cancellationReason')
				.orderBy('count', 'DESC')
				.limit(5)
				.getRawMany<ICancellationReasonRaw>(),
		]);

		const result = {
			statusDistribution: statusData.map((i) => ({
				status: i.status,
				count: Number(i.count),
			})),
			cancellationReasons: reasonData.map((i) => ({
				reason: i.reason,
				count: Number(i.count),
			})),
		};

		await this.redis.set(cacheKey, result, 1_800_000);
		return result;
	}

	async getOrdersRevenueTrend(days: number = 30) {
		const cacheKey = `analytics:revenue_trend:${days}`;

		const cached = await this.redis.get(cacheKey);
		if (cached) return cached;

		const data = await this.orderRepository
			.createQueryBuilder('order')
			.select([
				'DATE(order.orderDate) AS date',
				'COUNT(order.id) AS orders_count',
				'SUM(order.price) AS revenue',
			])
			.where('order.orderStatus = :status', { status: OrderStatus.Completed })
			.andWhere("order.orderDate >= NOW() - INTERVAL '1 day' * :days", { days })
			.groupBy('DATE(order.orderDate)')
			.orderBy('date', 'ASC')
			.getRawMany<IOrdersRevenueTrendRaw>();

		const result = data.map((item) => ({
			date: item.date,
			orders_count: Number(item.orders_count),
			revenue: parseFloat(item.revenue || '0'),
		}));

		await this.redis.set(cacheKey, result, 1_800_000);
		return result;
	}

	private async getCustomerCurrentOrder(currentOrder: Order) {
		if (await this.isOrderInvalidForCustomer(currentOrder)) {
			return null;
		}

		let driver: User | null = null;
		let car: Car | null = null;

		if (currentOrder.driverId) {
			const [driverData, carData] = await Promise.all([
				firstValueFrom<User>(
					this.usersClient.send(
						{ cmd: 'get_user_by_id' },
						currentOrder.driverId
					)
				).catch(() => null),
				firstValueFrom<Car>(
					this.carsClient.send(
						{ cmd: 'get_car_by_driver_id' },
						currentOrder.driverId
					)
				).catch(() => null),
			]);
			driver = driverData;
			car = carData;
		}

		return {
			order: currentOrder,
			driver,
			car,
		};
	}

	private async getCurrentDriverOrder(currentOrder: Order) {
		if ((currentOrder.orderStatus as OrderStatus) === OrderStatus.IN_PROGRESS) {
			const customer = await firstValueFrom<User>(
				this.usersClient.send(
					{ cmd: 'get_user_by_id' },
					currentOrder.customerId
				)
			).catch(() => null);

			return {
				order: currentOrder,
				customer,
			};
		}
		return null;
	}

	async getCurrentUserOrder(userId: number, userRole: UserRoleId) {
		const currentOrder = await this.orderRepository.findOne({
			where:
				userRole === UserRoleId.Customer
					? { customerId: userId }
					: { driverId: userId },
			order: { orderDate: 'DESC' },
		});

		if (!currentOrder) return null;

		if (userRole === UserRoleId.Customer) {
			return this.getCustomerCurrentOrder(currentOrder);
		}

		if (userRole === UserRoleId.Driver) {
			return this.getCurrentDriverOrder(currentOrder);
		}

		return null;
	}

	private async isOrderInvalidForCustomer(order: Order): Promise<boolean> {
		if ((order.orderStatus as OrderStatus) === OrderStatus.Canceled) {
			return true;
		}

		if ((order.orderStatus as OrderStatus) === OrderStatus.Completed) {
			const comment = await this.commentRepository.findOne({
				where: { orderId: order.id },
			});
			if (comment) return true;

			const now = new Date();
			const orderDate = new Date(order.orderDate);
			const diffInMinutes = Math.floor(
				(now.getTime() - orderDate.getTime()) / (1000 * 60)
			);

			if (diffInMinutes > 15) {
				return true;
			}
		}

		return false;
	}

	async getAllOrdersWithStatusWaiting(limit: number, page: number) {
		const offset = (page - 1) * limit;

		const [orders, total] = await this.orderRepository.findAndCount({
			where: { orderStatus: OrderStatus.Waiting },
			take: limit,
			skip: offset,
			order: { orderDate: 'DESC' },
		});

		return {
			orders,
			total,
			page,
			limit,
			hasMore: offset + orders.length < total,
		};
	}

	async getUserOrdersWithComments(
		user: { id: number; role: UserRoleId },
		limit: number,
		page: number
	): Promise<OrdersHistory> {
		const offset = (page - 1) * limit;
		const { id: userId, role } = user;

		const cacheKey = `history:${role}:${userId}:p:${page}:l:${limit}`;

		try {
			const cachedHistory = await this.redis.get<OrdersHistory>(cacheKey);
			if (cachedHistory) {
				this.logger.log(`Cache hit for key: ${cacheKey}`);
				return cachedHistory;
			}

			const baseWhere = {
				orderStatus: In([OrderStatus.Completed, OrderStatus.Canceled]),
			};

			let where: any = baseWhere;

			if (role === UserRoleId.Customer) {
				where = { ...baseWhere, customerId: userId };
			} else if (role === UserRoleId.Driver) {
				where = { ...baseWhere, driverId: userId };
			} else {
				this.logger.error(
					AppLogs.NOT_ENOUGH_RIGHTS_TO_GET_ORDER_HISTORY(userId)
				);
				throw new RpcException({
					statusCode: HttpStatus.FORBIDDEN,
					message: AppErrors.NOT_ENOUGH_RIGHTS,
				});
			}

			const [orders, total] = await this.orderRepository.findAndCount({
				// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
				where,
				relations: ['comment'],
				order: { orderDate: 'DESC' },
				take: limit,
				skip: offset,
			});

			if (total === 0) {
				const emptyResult = {
					orders: [],
					total: 0,
					page,
					limit,
					hasMore: false,
				};
				await this.redis.set(cacheKey, emptyResult, 300_000);
				throw new RpcException({
					statusCode: HttpStatus.NOT_FOUND,
					message: AppErrors.ORDER_NOT_FOUND_ERROR,
				});
			}

			const result: OrdersHistory = {
				orders,
				total,
				page,
				limit,
				hasMore: offset + orders.length < total,
			};

			await this.redis.set(cacheKey, result, 1_800_000); // 30 min in ms

			return result;
		} catch (error) {
			this.logger.error(`Error in getUserOrdersWithComments: ${error}`);
			throw error;
		}
	}

	async createOrder(userId: number, dto: CreateOrderDto) {
		const user = await firstValueFrom<User>(
			this.usersClient.send({ cmd: 'get_user_by_id' }, userId)
		).catch(() => null);

		if (!user?.fullName || !user?.phone) {
			throw new RpcException({
				statusCode: HttpStatus.BAD_REQUEST,
				message: AppErrors.NOT_ENOUGH_DATA_TO_CREATE_ORDER,
			});
		}

		const existingOrder = await this.orderRepository.findOne({
			where: [
				{ customerId: userId, orderStatus: OrderStatus.Waiting },
				{ customerId: userId, orderStatus: OrderStatus.IN_PROGRESS },
			],
		});

		if (existingOrder) {
			throw new RpcException({
				statusCode: HttpStatus.CONFLICT,
				message: AppErrors.ORDER_ALREADY_EXISTS,
			});
		}

		const tariff = await firstValueFrom<Tariff>(
			this.tariffsClient.send({ cmd: 'get_tariff_by_id' }, dto.tariffId)
		).catch(() => null);

		if (!tariff) {
			this.logger.error(AppLogs.TARIFF_NOT_FOUND(dto.tariffId));
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.TARIFFS_NOT_FOUND,
			});
		}

		const newOrder = this.orderRepository.create({
			addressStart: dto.addressStart,
			addressFinish: dto.addressFinish,
			distance: dto.distance,
			price: dto.price.toString(),
			customerId: userId,
			orderStatus: OrderStatus.Waiting,
			orderDate: new Date(),
			tariffId: tariff.id,
			tariffName: tariff.name,
			tariffMinPrice: tariff.minPrice,
			tariffCommissionRate: tariff.commissionRate,
		});
		const savedOrder = await this.orderRepository.save(newOrder);

		this.eventsClient.emit('order_created', savedOrder);

		return savedOrder;
	}

	async acceptOrder(orderId: string, driverId: number) {
		const user = await firstValueFrom<User>(
			this.usersClient.send({ cmd: 'get_user_by_id' }, driverId)
		).catch(() => null);

		if (!user || (user.roleId as UserRoleId) !== UserRoleId.Driver) {
			this.logger.error(AppLogs.ORDER_NOT_FOUND(driverId));
			throw new RpcException({
				statusCode: HttpStatus.FORBIDDEN,
				message: AppErrors.ACCEPTING_ORDER_CONFLICT,
			});
		}

		const updateResult = await this.orderRepository.update(
			{
				id: +orderId,
				orderStatus: OrderStatus.Waiting,
			},
			{
				driverId: driverId,
				orderStatus: OrderStatus.IN_PROGRESS,
			}
		);

		if (updateResult.affected === 0) {
			this.logger.error(
				`Order ${orderId} already taken or not found for driver ${driverId}`
			);
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.ORDER_ALREADY_CREATED_OR_TAKEN,
			});
		}

		const order = await this.orderRepository.findOne({
			where: { id: +orderId },
		});

		this.eventsClient.emit('order_accepted', order);

		return { message: 'Order accepted successfully' };
	}

	async completeOrder(orderId: string, userId: number) {
		const order = await this.orderRepository.findOne({
			where: { id: +orderId },
		});

		if (!order) {
			this.logger.error(AppLogs.ORDER_NOT_EXISTS_TO_COMPLETE(userId));
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.ORDER_NOT_FOUND_ERROR,
			});
		}

		if (order.driverId !== userId) {
			this.logger.error(AppLogs.UNAUTHORIZED_TO_COMPLETE_ORDER(userId));
			throw new RpcException({
				statusCode: HttpStatus.FORBIDDEN,
				message: AppErrors.UNAUTHORIZED_TO_COMPLETE_ORDER,
			});
		}

		if ((order.orderStatus as OrderStatus) !== OrderStatus.IN_PROGRESS) {
			throw new RpcException({
				statusCode: HttpStatus.BAD_REQUEST,
				message: AppErrors.INVALID_STATUS_TO_COMPLETE_ORDER,
			});
		}

		order.orderStatus = OrderStatus.Completed;
		order.orderDate = new Date();

		const savedOrder = await this.orderRepository.save(order);

		this.eventsClient.emit('order_completed', savedOrder);

		return savedOrder;
	}

	async cancelOrder(orderId: string, userId: number, reason: string) {
		const order = await this.orderRepository.findOne({
			where: { id: +orderId },
		});

		if (!order) {
			this.logger.error(AppLogs.ORDER_NOT_EXISTS_TO_CANCEL(userId));
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.ORDER_NOT_FOUND_ERROR,
			});
		}

		if (order.driverId !== userId) {
			this.logger.error(AppLogs.UNAUTHORIZED_TO_CANCEL_ORDER(userId));
			throw new RpcException({
				statusCode: HttpStatus.FORBIDDEN,
				message: AppErrors.UNAUTHORIZED_TO_CANCEL_ORDER,
			});
		}

		if ((order.orderStatus as OrderStatus) === OrderStatus.Completed) {
			throw new RpcException({
				statusCode: HttpStatus.BAD_REQUEST,
				message: AppErrors.ORDER_ALREADY_COMPLETED,
			});
		}

		order.orderStatus = OrderStatus.Canceled;
		order.cancellationReason = reason;

		const savedOrder = await this.orderRepository.save(order);

		this.eventsClient.emit('order_cancelled', savedOrder);

		return savedOrder;
	}

	async deleteCurrentOrder(userId: number, userRole: UserRoleId) {
		const currentOrder = await this.orderRepository.findOne({
			where: { customerId: userId },
			order: { orderDate: 'DESC' },
		});

		if (!currentOrder) {
			return { message: 'No active order found' };
		}

		if (
			userRole !== UserRoleId.Customer ||
			(currentOrder.orderStatus as OrderStatus) !== OrderStatus.Waiting
		) {
			this.logger.error(AppLogs.ORDER_DELETING_CONFLICT(userId));
			throw new RpcException({
				statusCode: HttpStatus.CONFLICT,
				message: AppErrors.ORDER_DELETING_CONFLICT,
			});
		}

		await this.orderRepository.delete(currentOrder.id);
		this.eventsClient.emit('order_removed', { orderId: currentOrder.id });
		return { message: 'Order deleted successfully' };
	}

	async getOrderById(id: number): Promise<Order> {
		const order = await this.orderRepository.findOne({ where: { id } });

		if (!order) {
			this.logger.error(AppLogs.ORDER_NOT_FOUND(id));
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.ORDER_NOT_FOUND_ERROR,
			});
		}

		return order;
	}
}
