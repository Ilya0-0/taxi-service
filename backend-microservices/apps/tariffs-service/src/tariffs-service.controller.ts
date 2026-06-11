import { TariffsService } from './tariffs-service.service';
import { CreateTariffDto } from '@app/shared/dtos/createTariff';
import { UpdateTariffDto } from '@app/shared/dtos/updateTariff';
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class TariffsController {
	constructor(private readonly tariffsService: TariffsService) {}

	@MessagePattern({ cmd: 'get_all_tariffs' })
	async getAll() {
		return this.tariffsService.getAllTariffs();
	}

	@MessagePattern({ cmd: 'create_tariff' })
	async create(@Payload() createDto: CreateTariffDto) {
		return this.tariffsService.createTariff(createDto);
	}

	@MessagePattern({ cmd: 'update_tariff' })
	async update(@Payload() data: { id: number; updateDto: UpdateTariffDto }) {
		return this.tariffsService.updateTariff(data.id, data.updateDto);
	}

	@MessagePattern({ cmd: 'delete_tariff' })
	async delete(@Payload() data: { id: number; userId: number }) {
		return this.tariffsService.deleteTariff(data.id, data.userId);
	}

	@MessagePattern({ cmd: 'get_tariff_by_id' })
	async getById(@Payload() data: { id: number }) {
		return this.tariffsService.getTariffById(data.id);
	}
}
