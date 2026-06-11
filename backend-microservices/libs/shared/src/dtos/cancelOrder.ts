import type { TariffsIds } from '../common';
import { ApiProperty } from '@nestjs/swagger';
import {
	IsNotEmpty,
	IsNumber,
	IsPositive,
	IsString,
	Min,
} from 'class-validator';

export class CreateOrderDto {
	@ApiProperty({ example: 'Start Address', description: 'Точка отправления' })
	@IsString()
	@IsNotEmpty()
	addressStart: string;

	@ApiProperty({ example: 'Finish Address', description: 'Точка прибытия' })
	@IsString()
	@IsNotEmpty()
	addressFinish: string;

	@ApiProperty({ example: 10.5, description: 'Дистанция в километрах' })
	@IsNumber()
	@IsPositive()
	distance: number;

	@ApiProperty({ example: 1337.1, description: 'Итоговая стоимость' })
	@IsNumber()
	@Min(0)
	price: number;

	@ApiProperty({ example: 2, description: 'ID выбранного тарифа' })
	@IsNumber()
	@IsNotEmpty()
	tariffId: TariffsIds;
}
