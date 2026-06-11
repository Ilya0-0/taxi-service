import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class createUserDto {
  @ApiProperty({
    description: 'Электронная почта пользователя',
    example: 'user@example.com',
  })
  @IsString()
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'Пароль пользователя',
    minLength: 6,
    maxLength: 16,
    example: 'StrongPass123',
  })
  @IsString()
  @IsNotEmpty({ message: 'Пароль обязателен.' })
  @MinLength(6, { message: 'Пароль должен быть не менее 6 символов.' })
  @MaxLength(16, { message: 'Пароль должен быть не более 16 символов.' })
  password: string;
}
