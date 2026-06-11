import { ApiProperty } from '@nestjs/swagger';
import {
	IsBoolean,
	IsEmail,
	IsNotEmpty,
	IsString,
	MaxLength,
} from 'class-validator';

export class CreateFeedbackDto {
	@ApiProperty({
		description: 'Имя владельца (автора отзыва)',
		maxLength: 100,
		example: 'John Doe',
	})
	@IsString()
	@IsNotEmpty({ message: 'Имя владельца обязательно.' })
	@MaxLength(100)
	ownerName: string;

	@ApiProperty({
		description: 'Email владельца',
		maxLength: 255,
		example: 'owner@example.com',
	})
	@IsString()
	@IsEmail({}, { message: 'Некорректный формат email.' })
	@IsNotEmpty({ message: 'Email обязателен.' })
	@MaxLength(255)
	ownerEmail: string;

	@ApiProperty({
		description: 'Цвет автомобиля',
		example: 'Red',
	})
	@IsString()
	@IsNotEmpty({ message: 'Цвет обязателен.' })
	color: string;

	@ApiProperty({
		description: 'Гос. номер автомобиля',
		example: '1111 AB-1',
	})
	@IsString()
	@IsNotEmpty({ message: 'Номер автомобиля обязателен.' })
	number: string;

	@ApiProperty({
		description: 'Марка и модель автомобиля',
		example: 'Toyota Camry',
	})
	@IsString()
	@IsNotEmpty({ message: 'Название автомобиля обязательно.' })
	name: string;
}

export class PinFeedbackDto {
	@ApiProperty({ example: true, description: 'Закрепить или открепить отзыв' })
	@IsBoolean()
	isPinned: boolean;
}
