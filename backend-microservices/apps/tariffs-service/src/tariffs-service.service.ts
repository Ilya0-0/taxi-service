import { CACHE_TARIFFS_KEY } from '../constants/cache';
import { DEFAULT_TARIFFS } from '../constants/tariffs';
import {
	AppErrors,
	AppLogs,
	LoggerService,
	Tariff,
	TariffsIds,
	TariffsNames,
} from '@app/shared';
import { CreateTariffDto } from '@app/shared/dtos/createTariff';
import { UpdateTariffDto } from '@app/shared/dtos/updateTariff';
import { RedisService } from '@app/shared/modules/redis/redis.service';
import { HttpStatus, Injectable, OnModuleInit } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class TariffsService implements OnModuleInit {
	constructor(
		@InjectRepository(Tariff)
		private tariffRepository: Repository<Tariff>,
		private logger: LoggerService,
		private readonly redis: RedisService
	) {}

	async onModuleInit() {
		await this.seedTariffs();
	}

	private async seedTariffs() {
		this.logger.log('[DB] Checking tariffs database status...');

		let tariffs = await this.tariffRepository.find();

		if (tariffs.length === 0) {
			this.logger.log('Database is empty. Starting tariffs seeding process...');

			const createdTariffs = this.tariffRepository.create(DEFAULT_TARIFFS);
			tariffs = await this.tariffRepository.save(createdTariffs);

			this.logger.log(`Successfully seeded ${tariffs.length} tariffs.`);
		}

		this.logger.log('Warming up tariffs cache in Redis...');
		await this.redis.set(CACHE_TARIFFS_KEY, tariffs);
	}

	async getTariffByName(name: TariffsNames): Promise<Tariff | null> {
		return await this.tariffRepository.findOne({ where: { name } });
	}

	async getAllTariffs(): Promise<Tariff[]> {
		const cached = await this.redis.get<Tariff[]>(CACHE_TARIFFS_KEY);

		if (cached) return cached;

		const tariffs = await this.tariffRepository.find();

		if (!tariffs || tariffs.length === 0) {
			this.logger.error(AppErrors.TARIFFS_NOT_FOUND, TariffsService.name);
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.TARIFFS_NOT_FOUND,
			});
		}

		await this.redis.set(CACHE_TARIFFS_KEY, tariffs);

		return tariffs;
	}

	async createTariff(dto: CreateTariffDto): Promise<Tariff> {
		const existing = await this.getTariffByName(dto.name);
		if (existing) {
			throw new RpcException({
				statusCode: HttpStatus.CONFLICT,
				message: AppErrors.TARIFF_ALREADY_EXISTS,
			});
		}

		const newTariff = this.tariffRepository.create({
			name: dto.name,
			minPrice: dto.minPrice,
			commissionRate: dto.commissionRate,
		});

		const saved = await this.tariffRepository.save(newTariff);

		await this.redis.del(CACHE_TARIFFS_KEY);

		return saved;
	}

	async updateTariff(id: TariffsIds, dto: UpdateTariffDto): Promise<Tariff> {
		const tariff = await this.tariffRepository.findOne({ where: { id } });

		if (!tariff) {
			this.logger.error(AppLogs.TARIFF_NOT_FOUND(id));
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.TARIFFS_NOT_FOUND,
			});
		}

		const updatedTariff = this.tariffRepository.merge(tariff, dto);
		const saved = await this.tariffRepository.save(updatedTariff);

		await this.redis.del(CACHE_TARIFFS_KEY);

		return saved;
	}

	async deleteTariff(
		id: TariffsIds,
		userId: number
	): Promise<{ message: string }> {
		const result = await this.tariffRepository.delete(id);
		if (result.affected === 0) {
			this.logger.error(AppLogs.TARIFF_NOT_FOUND_TO_DELETE(id, userId));
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.TARIFFS_NOT_FOUND,
			});
		}

		await this.redis.del(CACHE_TARIFFS_KEY);
		return { message: `Tarriff with id ${id} deleted successfully` };
	}

	async getTariffById(id: number): Promise<Tariff> {
		const tariff = await this.tariffRepository.findOneBy({ id });

		if (!tariff) {
			this.logger.error(`Tariff with ID ${id} not found`);
			throw new RpcException({
				statusCode: HttpStatus.NOT_FOUND,
				message: AppErrors.TARIFFS_NOT_FOUND,
			});
		}

		return tariff;
	}
}
