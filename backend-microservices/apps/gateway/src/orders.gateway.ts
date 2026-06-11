import { Car, Order, User, UserRole } from '@app/shared';
import {
	ConnectedSocket,
	MessageBody,
	OnGatewayConnection,
	OnGatewayDisconnect,
	SubscribeMessage,
	WebSocketGateway,
	WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
	cors: {
		origin: '*',
		credentials: true,
	},
})
export class OrdersWsGateway
	implements OnGatewayConnection, OnGatewayDisconnect
{
	@WebSocketServer()
	server: Server;

	handleConnection(client: Socket) {
		console.log(`Client connected: ${client.id}`);
	}

	handleDisconnect(client: Socket) {
		console.log(`Client disconnected: ${client.id}`);
	}

	@SubscribeMessage('join')
	async handleJoin(
		@MessageBody() data: { userId: number; role: string },
		@ConnectedSocket() client: Socket
	) {
		await client.join(`user_${data.userId}`);

		if ((data.role as UserRole) === UserRole.Driver) {
			await client.join('drivers');
		}

		console.log(`User ${data.userId} joined as ${data.role}`);
	}

	notifyDriversNewOrder(order: Order) {
		this.server.to('drivers').emit('new_order', order);
	}

	notifyCustomer(
		customerId: number,
		payload: { order: Order; driver: User | null; car: Car | null }
	) {
		this.server.to(`user_${customerId}`).emit('order_updated', payload);
	}

	notifyDriver(
		driverId: number,
		payload: { order: Order; customer: User | null }
	) {
		this.server.to(`user_${driverId}`).emit('order_updated', payload);
	}

	notifyOrderCompleted(
		customerId: number,
		driverId: number,
		payload: { order: Order; driver: User | null; car: Car | null }
	) {
		this.server.to(`user_${customerId}`).emit('order_updated', {
			order: payload.order,
			driver: payload.driver,
			car: payload.car,
		});
		this.server
			.to(`user_${driverId}`)
			.emit('order_updated', { order: payload.order, customer: null });
	}

	notifyOrderCancelled(customerId: number, driverId: number, order: Order) {
		this.server.to(`user_${customerId}`).emit('order_updated', null);
		if (driverId) {
			this.server
				.to(`user_${driverId}`)
				.emit('order_updated', { order, customer: null });
		}
	}

	orderRemoved(orderId: number) {
		this.server.to('drivers').emit('order_removed', { orderId });
	}
}
