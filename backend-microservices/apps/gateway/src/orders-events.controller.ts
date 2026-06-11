import { OrdersWsGateway } from './orders.gateway';
import { Car, Order, User } from '@app/shared';
import { Controller, Inject } from '@nestjs/common';
import { ClientProxy, EventPattern, Payload } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Controller()
export class OrdersEventsController {
	constructor(
		@Inject(OrdersWsGateway)
		private readonly ordersGateway: OrdersWsGateway,
		@Inject('USERS_CLIENT')
		private readonly usersClient: ClientProxy,
		@Inject('CARS_CLIENT')
		private readonly carsClient: ClientProxy
	) {}

	@EventPattern('order_created')
	handleOrderCreated(@Payload() data: Order) {
		this.ordersGateway.notifyDriversNewOrder(data);
		this.ordersGateway.notifyCustomer(data.customerId, {
			order: data,
			driver: null,
			car: null,
		});
	}

	@EventPattern('order_accepted')
	async handleOrderAccepted(@Payload() order: Order) {
		const [driver, car] = await Promise.all([
			firstValueFrom<User>(
				this.usersClient.send({ cmd: 'get_user_by_id' }, order.driverId)
			).catch(() => null),
			firstValueFrom<Car>(
				this.carsClient.send({ cmd: 'get_car_by_driver_id' }, order.driverId)
			).catch(() => null),
		]);

		const customer = await firstValueFrom<User>(
			this.usersClient.send({ cmd: 'get_user_by_id' }, order.customerId)
		).catch(() => null);

		this.ordersGateway.notifyCustomer(order.customerId, { order, driver, car });

		this.ordersGateway.notifyDriver(order.driverId, { order, customer });
	}

	@EventPattern('order_completed')
	async handleOrderCompleted(@Payload() data: Order) {
		const [driver, car] = await Promise.all([
			firstValueFrom<User>(
				this.usersClient.send({ cmd: 'get_user_by_id' }, data.driverId)
			).catch(() => null),
			firstValueFrom<Car>(
				this.carsClient.send({ cmd: 'get_car_by_driver_id' }, data.driverId)
			).catch(() => null),
		]);

		this.ordersGateway.notifyOrderCompleted(data.customerId, data.driverId, {
			order: data,
			driver,
			car,
		});
	}

	@EventPattern('order_cancelled')
	handleOrderCancelled(@Payload() data: Order) {
		this.ordersGateway.notifyOrderCancelled(
			data.customerId,
			data.driverId,
			data
		);
	}

	@EventPattern('order_removed')
	handleOrderRemoved(@Payload() data: { orderId: number }) {
		this.ordersGateway.orderRemoved(data.orderId);
	}
}
