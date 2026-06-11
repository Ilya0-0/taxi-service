import { CARS_SERVICE_INJ_KEY, Outbox } from '@app/shared';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { firstValueFrom } from 'rxjs';
import { Repository } from 'typeorm';

@Injectable()
export class OutboxProcessor {
	constructor(
		@InjectRepository(Outbox) private outboxRepo: Repository<Outbox>,
		@Inject(CARS_SERVICE_INJ_KEY) private readonly carsRmqClient: ClientProxy
	) {}

	@Cron(CronExpression.EVERY_10_SECONDS)
	async processOutbox() {
		const messages = await this.outboxRepo.find({
			where: { processed: false },
		});

		for (const msg of messages) {
			try {
				await firstValueFrom(this.carsRmqClient.emit(msg.type, msg.payload));

				msg.processed = true;
				await this.outboxRepo.save(msg);
			} catch (err) {
				console.error('Failed to send message', err);
			}
		}
	}
}
