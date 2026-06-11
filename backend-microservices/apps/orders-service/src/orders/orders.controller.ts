import { OrdersHistory, OrdersService } from './orders.service';
import { Order, ReqUser, UserRoleId } from '@app/shared';
import { CreateOrderDto } from '@app/shared/dtos';
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class OrdersController {
	constructor(private readonly ordersService: OrdersService) {}

	@MessagePattern({ cmd: 'get_tariff_performance' })
	async getTariffPerformance() {
		return this.ordersService.getTariffPerformance();
	}

	@MessagePattern({ cmd: 'get_order_volume_trend' })
	async getOrderVolumeTrend(@Payload() data: { days?: number }) {
		return this.ordersService.getOrderVolumeTrend(data?.days ?? 30);
	}

	@MessagePattern({ cmd: 'get_orders_by_tariff' })
	async getOrdersByTariff() {
		return this.ordersService.getOrdersByTariff();
	}

	@MessagePattern({ cmd: 'get_order_analysis' })
	async getOrderAnalysis() {
		return this.ordersService.getOrderAnalysis();
	}

	@MessagePattern({ cmd: 'get_orders_revenue_trend' })
	async getOrdersRevenueTrend(@Payload() data: { days?: number }) {
		return this.ordersService.getOrdersRevenueTrend(data?.days ?? 30);
	}

	@MessagePattern({ cmd: 'get_current_user_order' })
	async getCurrentUserOrderData(
		@Payload() data: { id: number; role: UserRoleId }
	) {
		return this.ordersService.getCurrentUserOrder(data.id, data.role);
	}

	@MessagePattern({ cmd: 'get_waiting_orders' })
	async getAllOrdersWithStatusWaiting(
		@Payload() data: { page?: number; limit?: number }
	) {
		const limit = data.limit || 10;
		const page = data.page || 1;

		return this.ordersService.getAllOrdersWithStatusWaiting(limit, page);
	}

	@MessagePattern({ cmd: 'get_user_order_history' })
	async getUserOrdersWithComments(
		@Payload() data: { user: ReqUser; page?: number; limit?: number }
	): Promise<OrdersHistory> {
		const limit = data.limit || 5;
		const page = data.page || 1;

		return this.ordersService.getUserOrdersWithComments(data.user, limit, page);
	}

	@MessagePattern({ cmd: 'get_order_by_id' })
	async getOrderById(@Payload() id: number): Promise<Order> {
		return this.ordersService.getOrderById(id);
	}

	@MessagePattern({ cmd: 'create_order' })
	async createOrder(@Payload() data: { userId: number; dto: CreateOrderDto }) {
		return this.ordersService.createOrder(data.userId, data.dto);
	}

	@MessagePattern({ cmd: 'delete_current_order' })
	async deleteCurrentOrder(
		@Payload() data: { userId: number; role: UserRoleId }
	) {
		return this.ordersService.deleteCurrentOrder(data.userId, data.role);
	}

	@MessagePattern({ cmd: 'cancel_order' })
	async cancelOrder(
		@Payload() data: { id: string; userId: number; reason: string }
	) {
		return this.ordersService.cancelOrder(data.id, data.userId, data.reason);
	}

	@MessagePattern({ cmd: 'accept_order' })
	async acceptOrder(@Payload() data: { id: string; userId: number }) {
		return this.ordersService.acceptOrder(data.id, data.userId);
	}

	@MessagePattern({ cmd: 'complete_order' })
	async completeOrder(@Payload() data: { id: string; userId: number }) {
		return this.ordersService.completeOrder(data.id, data.userId);
	}
}
