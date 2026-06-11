import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Length } from 'class-validator';

export class UpdatePendingCarDto {
	@ApiPropertyOptional({
		example: 'Toyota Camry',
		description: 'Марка и модель автомобиля',
	})
	@IsOptional()
	@IsString()
	@Length(2, 50)
	name?: string;

	@ApiPropertyOptional({ example: 'Белый', description: 'Цвет кузова' })
	@IsOptional()
	@IsString()
	color?: string;

	@ApiPropertyOptional({
		example: 'XXXX NN-X',
	})
	@IsOptional()
	@IsString()
	number?: string;
}
