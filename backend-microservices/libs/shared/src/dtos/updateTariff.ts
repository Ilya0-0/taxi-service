import { CreateTariffDto } from './createTariff';
import { PartialType } from '@nestjs/swagger';

export class UpdateTariffDto extends PartialType(CreateTariffDto) {}
