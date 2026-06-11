import { CommentsService } from './comments.service';
import { CreateCommentDto, GetCommentsWithDetailsDto } from '@app/shared/dtos';
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class CommentsController {
	constructor(private readonly commentsService: CommentsService) {}

	@MessagePattern({ cmd: 'create_comment' })
	async createComment(
		@Payload() data: { orderId: number; dto: CreateCommentDto }
	) {
		return this.commentsService.create(data.orderId, data.dto);
	}

	@MessagePattern({ cmd: 'get_all_comments' })
	async getAllComments(@Payload() query: GetCommentsWithDetailsDto) {
		return this.commentsService.getAllCommentsWithDetails(
			query.limit,
			query.page
		);
	}

	@MessagePattern({ cmd: 'delete_comment' })
	async deleteComment(@Payload() id: number) {
		return this.commentsService.deleteComment(id);
	}
}
