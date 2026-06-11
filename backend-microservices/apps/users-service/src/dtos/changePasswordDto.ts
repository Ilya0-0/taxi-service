import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({
    description: 'Текущий (старый) пароль пользователя.',
    minLength: 6,
    maxLength: 16,
    example: 'OldPass123',
  })
  @IsString()
  @IsNotEmpty({ message: 'Текущий пароль обязателен.' })
  @MinLength(6, { message: 'Пароль должен быть не менее 6 символов.' })
  @MaxLength(16, { message: 'Пароль должен быть не более 16 символов.' })
  currentPassword!: string;

  @ApiProperty({
    description: 'Новый пароль пользователя.',
    minLength: 6,
    maxLength: 16,
    example: 'NewPass456',
  })
  @IsString()
  @IsNotEmpty({ message: 'Новый пароль обязателен.' })
  @MinLength(6, { message: 'Новый пароль должен быть не менее 6 символов.' })
  @MaxLength(16, { message: 'Новый пароль должен быть не более 16 символов.' })
  newPassword!: string;
}
