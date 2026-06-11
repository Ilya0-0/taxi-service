import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class UpdateUserDetailsDto {
  @ApiProperty({
    description: 'Номер телефона (только цифры)',
    maxLength: 15,
    required: false,
    example: '375294563456',
  })
  @IsString()
  @MaxLength(15)
  @Matches(/^[0-9]+$/, {
    message: 'Номер телефона должен содержать только цифры.',
  })
  @IsOptional()
  phone?: string;

  @ApiProperty({
    description: 'Полное имя пользователя',
    maxLength: 100,
    required: false,
    example: 'Иванов Иван',
  })
  @IsString()
  @MaxLength(100)
  @IsOptional()
  fullName?: string;
}
