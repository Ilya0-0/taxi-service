import { ApiProperty } from '@nestjs/swagger';
import { IsInt } from 'class-validator';

export class UpdateUserRoleDto {
  @ApiProperty({
    description: 'ID роли пользователя (числовое значение)',
    required: false,
    type: Number,
    example: 1,
  })
  @IsInt()
  roleId: number;
}
