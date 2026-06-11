import {
	AppErrors,
	AppLogs,
	Comment,
	LoggerService,
	Order,
	User,
} from '@app/shared';
import { CreateCommentDto } from '@app/shared/dtos';
import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { firstValueFrom } from 'rxjs';
import { Repository } from 'typeorm';

@Injectable()
export class CommentsService {
	constructor(
		@InjectRepository(Comment)
		private commentRepository: Repository<Comment>,
		@InjectRepository(Order)
		private orderRepository: Repository<Order>,
		private logger: LoggerService,
		@Inject('USERS_CLIENT') private readonly usersClient: ClientProxy // and this
	) {}

	async create(orderId: number, dto: CreateCommentDto): Promise<Comment> {
		const order = await this.orderRepository.findOneBy({ id: orderId });

		if (!order) {
			this.logger.error(AppLogs.ORDER_NOT_FOUND(orderId));
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.ORDER_NOT_FOUND_ERROR,
			});
		}

		const existingComment = await this.commentRepository.findOneBy({ orderId });

		if (existingComment) {
			this.logger.error(AppLogs.COMMENT_ALREADY_EXISTS(existingComment.id));
			throw new RpcException({
				statusCode: HttpStatus.BAD_REQUEST,
				message: AppErrors.COMMENT_ALREADY_EXISTS,
			});
		}

		const comment = this.commentRepository.create({
			order: order,
			orderId: orderId,
			textComment: dto.textComment,
			orderDate: new Date(),
		});

		return await this.commentRepository.save(comment);
	}

	async getAllCommentsWithDetails(limit: number = 10, page: number = 1) {
		const offset = (page - 1) * limit;

		const [comments, total] = await this.commentRepository.findAndCount({
			relations: ['order'],
			take: limit,
			skip: offset,
			order: { orderDate: 'DESC' },
		});

		const userIds = new Set<number>();
		comments.forEach((c) => {
			if (c.order?.customerId) userIds.add(c.order.customerId);
			if (c.order?.driverId) userIds.add(c.order.driverId);
		});

		if (userIds.size === 0) return { comments, total };

		const users = await firstValueFrom<User[]>(
			this.usersClient.send({ cmd: 'get_users_by_ids' }, Array.from(userIds))
		).catch(() => [] as User[]);

		const userMap = new Map<number, User>(users.map((u) => [u.id, u]));

		comments.forEach((c) => {
			if (c.order) {
				c.order.customer = userMap.get(c.order.customerId) || undefined;
				c.order.driver = userMap.get(c.order.driverId) || undefined;
			}
		});

		return { comments, total };
	}

	async deleteComment(id: number): Promise<{ message: string }> {
		const result = await this.commentRepository.delete(id);

		if (result.affected === 0) {
			this.logger.error(AppLogs.COMMENT_NOT_FOUND(id));
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.COMMENT_NOT_FOUND_ERROR,
			});
		}

		return { message: `Comment with id ${id} successfully deleted` };
	}
}
