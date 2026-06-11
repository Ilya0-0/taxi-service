import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, Min } from 'class-validator';

export class GetUsersDto {
  @ApiPropertyOptional({ description: 'Номер страницы', default: 1 })
  @IsOptional()
  @Min(1)
  @Type(() => Number)
  page: number = 1;

  @ApiPropertyOptional({ description: 'Количество записей', default: 10 }) // Добавляет инпут в UI
  @IsOptional()
  @Min(1)
  @Type(() => Number)
  limit: number = 10;
}
