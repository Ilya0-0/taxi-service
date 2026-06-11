import { FeedbacksService } from './feedbacks-service.service';
import { GetFeedbacksDto, UpdatePendingCarDto } from '@app/shared/dtos';
import { CreateFeedbackDto } from '@app/shared/dtos/createFeedback';
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class FeedbacksController {
	constructor(private readonly feedbackService: FeedbacksService) {}

	@MessagePattern({ cmd: 'get_all_feedbacks' })
	async getFeedbacks(@Payload() query: GetFeedbacksDto) {
		return this.feedbackService.getAllFeedbacks(query);
	}

	@MessagePattern({ cmd: 'get_feedback_by_id' })
	async getFeedback(@Payload() data: { id: number }) {
		return this.feedbackService.getFeedbackById(data.id);
	}

	@MessagePattern({ cmd: 'create_feedback' })
	async createFeedback(
		@Payload() data: { userId: number; dto: CreateFeedbackDto }
	) {
		return this.feedbackService.createWithPendingCar(data.userId, data.dto);
	}

	@MessagePattern({ cmd: 'accept_feedback' })
	async acceptFeedback(@Payload() data: { id: number }) {
		return this.feedbackService.accept(data.id);
	}

	@MessagePattern({ cmd: 'pin_feedback' })
	async pinFeedback(@Payload() data: { id: number; isPinned: boolean }) {
		return this.feedbackService.pinFeedback(data.id, data.isPinned);
	}

	@MessagePattern({ cmd: 'delete_feedback' })
	async deleteFeedback(@Payload() data: { id: number }) {
		return this.feedbackService.delete(data.id);
	}

	@MessagePattern({ cmd: 'get_all_pending_cars' })
	async getAllPending() {
		return this.feedbackService.findAllPendingCars();
	}

	@MessagePattern({ cmd: 'get_all_pending_cars' })
	async findOnePendingCar(@Payload() data: { id: number }) {
		return this.feedbackService.findOnePendingCar(data.id);
	}

	@MessagePattern({ cmd: 'delete_pending_car' })
	async deletePending(@Payload() data: { id: number }) {
		return this.feedbackService.removePendingCar(data.id);
	}

	@MessagePattern({ cmd: 'update_pending_car' })
	async updatePending(
		@Payload() data: { id: number; updateDto: UpdatePendingCarDto }
	) {
		return this.feedbackService.updatePendingCar(data.id, data.updateDto);
	}
}
