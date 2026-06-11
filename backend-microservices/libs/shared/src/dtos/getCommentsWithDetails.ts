import { Type } from 'class-transformer';

export class GetCommentsWithDetailsDto {
  @Type(() => Number)
  page: number = 1;

  @Type(() => Number)
  limit: number = 10;
}
