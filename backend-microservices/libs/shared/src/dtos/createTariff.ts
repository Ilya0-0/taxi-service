import type { TariffsNames } from '../common';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTariffDto {
  @ApiProperty({ example: 'Economy' })
  name: TariffsNames;

  @ApiProperty({ example: 101 })
  minPrice: number;

  @ApiProperty({ example: 10 })
  commissionRate: number;
}
