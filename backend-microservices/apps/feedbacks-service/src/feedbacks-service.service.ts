import {
	CACHE_FEEDBACKS_KEY,
	FEEDBACK_LIST_TTL_MS,
} from '../constants/constants';
import { FeedbackResult } from './types';
import {
	AppErrors,
	AppLogs,
	CARS_SERVICE_INJ_KEY,
	Feedback,
	LoggerService,
	Outbox,
	PendingCar,
} from '@app/shared';
import { GetFeedbacksDto, UpdatePinStatusDto } from '@app/shared/dtos';
import { CreateFeedbackDto } from '@app/shared/dtos/createFeedback';
import { RedisService } from '@app/shared/modules/redis/redis.service';
import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class FeedbacksService {
	constructor(
		@InjectRepository(Feedback)
		private feedbackRepository: Repository<Feedback>,
		@InjectRepository(PendingCar)
		private pendingCarRepository: Repository<PendingCar>,
		@InjectRepository(Outbox)
		private outboxRepository: Repository<Outbox>,
		private logger: LoggerService,
		@Inject(CARS_SERVICE_INJ_KEY) private readonly rmqClient: ClientProxy,
		private readonly dataSource: DataSource,
		private readonly redis: RedisService
	) {}

	async findByPinStatus(
		isPinned: boolean,
		limit?: number,
		offset?: number
	): Promise<{ feedbacks: Feedback[]; count: number }> {
		if (isPinned) {
			const feedbacks = await this.feedbackRepository.find({
				where: { isPinned: true },
				relations: ['pendingCar'],
			});
			return { feedbacks, count: feedbacks.length };
		} else {
			const [feedbacks, count] = await this.feedbackRepository.findAndCount({
				where: { isPinned: false },
				relations: ['pendingCar'],
				take: limit,
				skip: offset,
				order: { feedbackDate: 'DESC' },
			});
			return { feedbacks, count };
		}
	}

	async getAllFeedbacks(query: GetFeedbacksDto): Promise<FeedbackResult> {
		const { page = 1, limit = 10 } = query;
		const offset = (page - 1) * limit;

		const cacheKey = await this.getCacheKey(`page:${page}:limit:${limit}`);

		const cached = await this.redis.get<FeedbackResult>(cacheKey);
		if (cached) return cached;

		const { feedbacks: pinnedFeedbacks } = await this.findByPinStatus(true);
		const { feedbacks: otherFeedbacks, count } = await this.findByPinStatus(
			false,
			limit,
			offset
		);

		const result = { pinnedFeedbacks, otherFeedbacks, count };

		await this.redis.set(cacheKey, result, FEEDBACK_LIST_TTL_MS);

		return result;
	}

	async findById(id: number): Promise<Feedback> {
		const feedback = await this.feedbackRepository.findOne({
			where: { id },
			relations: ['pendingCar'],
		});

		if (!feedback) {
			this.logger.error(AppLogs.FEEDBACK_NOT_FOUND(id));
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.FEEDBACK_NOT_FOUND,
			});
		}

		return feedback;
	}

	async accept(feedbackId: number) {
		const queryRunner = this.dataSource.createQueryRunner();
		await queryRunner.connect();
		await queryRunner.startTransaction();

		try {
			const feedback = await queryRunner.manager.findOne(Feedback, {
				where: { id: feedbackId },
				relations: ['pendingCar'],
			});

			if (!feedback) {
				throw new RpcException({
					statusCode: HttpStatus.NOT_FOUND,
					message: AppErrors.FEEDBACK_NOT_FOUND,
				});
			}

			const outboxMessage = queryRunner.manager.create(Outbox, {
				type: 'feedback_accepted',
				payload: {
					name: feedback.pendingCar.name,
					color: feedback.pendingCar.color,
					number: feedback.pendingCar.number,
					driverId: feedback.userId,
				},
			});

			await queryRunner.manager.save(outboxMessage);

			await queryRunner.manager.remove(feedback.pendingCar);
			await queryRunner.manager.remove(feedback);

			await queryRunner.commitTransaction();
			await this.invalidateCache();

			return { status: 'processed_and_queued' };
		} catch (error) {
			await queryRunner.rollbackTransaction();
			throw error;
		} finally {
			await queryRunner.release();
		}
	}

	async createWithPendingCar(
		userId: number,
		dto: CreateFeedbackDto
	): Promise<Feedback> {
		const queryRunner = this.dataSource.createQueryRunner();

		await queryRunner.connect();
		await queryRunner.startTransaction();

		try {
			const feedback = queryRunner.manager.create(Feedback, {
				userId,
				ownerName: dto.ownerName,
				ownerEmail: dto.ownerEmail,
				feedbackDate: new Date(),
			});

			const savedFeedback = await queryRunner.manager.save(Feedback, feedback);

			const pendingCar = queryRunner.manager.create(PendingCar, {
				color: dto.color,
				number: dto.number,
				name: dto.name,
				feedback: savedFeedback,
			});
			await queryRunner.manager.save(PendingCar, pendingCar);

			const outboxMessage = queryRunner.manager.create(Outbox, {
				type: 'feedback_created',
				payload: {
					feedbackId: savedFeedback.id,
					userId: userId,
					carName: dto.name,
				},
			});
			await queryRunner.manager.save(Outbox, outboxMessage);

			await queryRunner.commitTransaction();
			await this.invalidateCache();

			savedFeedback.pendingCar = pendingCar;
			return savedFeedback;
		} catch (error) {
			await queryRunner.rollbackTransaction();
			this.logger.error(AppLogs.FEEDBACK_CREATING_ERROR(dto));
			throw error;
		} finally {
			await queryRunner.release();
		}
	}

	async getFeedbackById(id: number) {
		try {
			const feedback = await this.feedbackRepository.findOne({ where: { id } });

			if (!feedback) {
				this.logger.error(AppLogs.FEEDBACK_NOT_FOUND(id));
				throw new RpcException({
					statusCode: HttpStatus.NOT_FOUND,
					message: AppErrors.FEEDBACK_NOT_FOUND,
				});
			}

			return feedback;
		} catch {
			throw new RpcException({
				statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
				message: AppErrors.FETCH_ERROR,
			});
		}
	}

	async update(id: number, data: UpdatePinStatusDto) {
		try {
			const feedback = await this.getFeedbackById(id);

			if (!feedback) {
				this.logger.error(AppLogs.FEEDBACK_NOT_FOUND(id));
				throw new RpcException({
					statusCode: HttpStatus.NOT_FOUND,
					message: AppErrors.FEEDBACK_NOT_FOUND,
				});
			}

			const updatedFeedback = this.feedbackRepository.merge(feedback, data);
			const saved = await this.feedbackRepository.save(updatedFeedback);
			await this.invalidateCache();

			return saved;
		} catch {
			throw new RpcException({
				statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
				message: AppErrors.FETCH_ERROR,
			});
		}
	}

	async delete(id: number) {
		try {
			const feedback = await this.feedbackRepository.findOne({
				where: { id },
				relations: {
					pendingCar: true,
				},
			});

			if (!feedback) {
				this.logger.error(AppLogs.FEEDBACK_NOT_FOUND(id));
				throw new RpcException({
					statusCode: HttpStatus.NOT_FOUND,
					message: AppErrors.FEEDBACK_NOT_FOUND,
				});
			}

			await this.feedbackRepository.remove(feedback);
			await this.invalidateCache();

			return true;
		} catch {
			throw new RpcException({
				statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
				message: AppErrors.DELETE_ERROR,
			});
		}
	}

	async pinFeedback(id: number, isPinned: boolean) {
		try {
			const result = await this.feedbackRepository.update(id, { isPinned });

			if (result.affected === 0) {
				this.logger.error(AppLogs.FEEDBACK_NOT_FOUND(id));
				throw new RpcException({
					statusCode: HttpStatus.NOT_FOUND,
					message: AppErrors.FEEDBACK_NOT_FOUND,
				});
			}

			await this.invalidateCache();

			return result.affected;
		} catch {
			throw new RpcException({
				statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
				message: AppErrors.FETCH_ERROR,
			});
		}
	}

	async findAllPendingCars() {
		return await this.pendingCarRepository.find({
			relations: ['feedback'],
		});
	}

	async findOnePendingCar(id: number) {
		const car = await this.pendingCarRepository.findOne({ where: { id } });
		if (!car) {
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.PENDING_CAR_NOT_FOUND_FOR_FEEDBACK,
			});
		}
		return car;
	}

	async updatePendingCar(id: number, updateData: Partial<PendingCar>) {
		await this.pendingCarRepository.update(id, updateData);
		return this.findOnePendingCar(id);
	}

	async removePendingCar(id: number) {
		const car = await this.findOnePendingCar(id);
		return await this.pendingCarRepository.remove(car);
	}

	private async getCacheKey(suffix: string): Promise<string> {
		const version =
			(await this.redis.get<string>(`${CACHE_FEEDBACKS_KEY}:version`)) || '1';
		return `${CACHE_FEEDBACKS_KEY}:v${version}:${suffix}`;
	}

	private async invalidateCache() {
		const newVersion = Date.now().toString();
		await this.redis.set(`${CACHE_FEEDBACKS_KEY}:version`, newVersion);
	}
}
