import { OrdersModule } from './orders.module';
import { OrdersService } from './orders.service';
import { Comment, Order, OrderStatus } from '@app/shared';
import { CreateOrderDto } from '@app/shared/dtos';
import {
	createMockOrder,
	createMockTariff,
	createMockUser,
} from '@app/shared/test-utils/factories';
import { INestMicroservice } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RpcException, Transport } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { of } from 'rxjs';
import { DataSource, Repository } from 'typeorm';

describe('Orders Subsystem (Integration E2E)', () => {
	let app: INestMicroservice;
	let dataSource: DataSource;
	let moduleFixture: TestingModule;
	let orderRepository: Repository<Order>;

	let mockUsersClient: { send: jest.Mock };
	let mockTariffsClient: { send: jest.Mock };
	let mockEventsClient: { emit: jest.Mock };

	beforeAll(async () => {
		mockUsersClient = { send: jest.fn() };
		mockTariffsClient = { send: jest.fn() };
		mockEventsClient = { emit: jest.fn() };

		moduleFixture = await Test.createTestingModule({
			imports: [
				ConfigModule.forRoot({
					isGlobal: true,
					envFilePath: '.env.test',
				}),
				TypeOrmModule.forRoot({
					type: 'postgres',
					host: process.env.ORDER_DB_HOST || 'localhost',
					port: parseInt(process.env.ORDER_DB_PORT || '5436'),
					username: process.env.ORDER_DB_USERNAME || 'postgres',
					password: process.env.ORDER_DB_PASSWORD || 'postgres',
					database: process.env.ORDER_DB_NAME || 'orders_test',
					entities: [Order, Comment],
					synchronize: true,
				}),
				OrdersModule,
			],
		})
			.overrideProvider('USERS_CLIENT')
			.useValue(mockUsersClient)
			.overrideProvider('TARIFFS_CLIENT')
			.useValue(mockTariffsClient)
			.overrideProvider('ORDERS_EVENTS_CLIENT')
			.useValue(mockEventsClient)
			.compile();

		app = moduleFixture.createNestMicroservice({
			transport: Transport.TCP,
		});

		await app.init();

		dataSource = moduleFixture.get<DataSource>(DataSource);
		orderRepository = moduleFixture.get<Repository<Order>>(
			getRepositoryToken(Order)
		);
	});

	afterAll(async () => {
		if (dataSource && dataSource.isInitialized) {
			await dataSource.destroy();
		}
		if (app) {
			await app.close();
		}
	});

	beforeEach(async () => {
		jest.clearAllMocks();

		const entities = dataSource.entityMetadatas;
		for (const entity of entities) {
			const repository = dataSource.getRepository(entity.name);
			await repository.query(
				`TRUNCATE "${entity.tableName}" RESTART IDENTITY CASCADE;`
			);
		}
	});

	describe('Сценарий: Создание нового заказа (createOrder)', () => {
		it('должен валидировать данные через RPC, выполнить INSERT в Postgres и зароутить событие', async () => {
			const customerId = 55;
			const createOrderDto: CreateOrderDto = {
				tariffId: 3,
				addressStart: 'ул. Пушкина, д. 10',
				addressFinish: 'пр. Ленина, д. 25',
				distance: 12.5,
				price: 450,
			};

			const fakeCustomer = createMockUser({
				id: customerId,
				fullName: 'Петр Петров',
				phone: '+79998887766',
			});
			const fakeTariff = createMockTariff({
				id: 3,
				name: 'Business',
				minPrice: 300,
				commissionRate: 0.2,
			});

			mockUsersClient.send.mockReturnValue(of(fakeCustomer));
			mockTariffsClient.send.mockReturnValue(of(fakeTariff));

			const ordersService = moduleFixture.get(OrdersService);

			const result = await ordersService.createOrder(
				customerId,
				createOrderDto as any
			);

			const orderInDb = await orderRepository.findOne({
				where: { id: result.id },
			});

			expect(orderInDb).not.toBeNull();
			expect(orderInDb?.customerId).toBe(customerId);
			expect(orderInDb?.addressStart).toBe(createOrderDto.addressStart);
			expect(orderInDb?.orderStatus).toBe(OrderStatus.Waiting);
			expect(orderInDb?.tariffName).toBe('Business');

			expect(mockEventsClient.emit).toHaveBeenCalledWith(
				'order_created',
				expect.objectContaining({ id: result.id })
			);
		});

		it('должен упасть с ошибкой CONFLICT, если в БД уже лежит активный заказ для этого customerId', async () => {
			const customerId = 99;

			const order = createMockOrder({ customerId });
			const activeOrder: Order = orderRepository.create(order);
			await orderRepository.save(activeOrder);

			mockUsersClient.send.mockReturnValue(
				of(createMockUser({ id: customerId }))
			);

			const ordersService = moduleFixture.get(OrdersService);
			const dto: CreateOrderDto = {
				tariffId: 1,
				addressStart: 'X',
				addressFinish: 'Y',
				distance: 5,
				price: 150,
			};

			await expect(ordersService.createOrder(customerId, dto)).rejects.toThrow(
				RpcException
			);

			expect(mockEventsClient.emit).not.toHaveBeenCalled();
		});
	});
});
