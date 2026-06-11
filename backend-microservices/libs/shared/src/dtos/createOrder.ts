import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CancelOrderDto {
	@ApiProperty({
		example: 'Водитель слишком долго едет',
		description: 'Причина отмены заказа',
	})
	@IsString()
	@IsNotEmpty()
	reason: string;
}
