import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateCarDto {
  @ApiProperty({
    example: 'Lesux LFA',
    description: 'Марка и модель автомобиля',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Белый', description: 'Цвет кузова' })
  @IsString()
  @IsNotEmpty()
  color: string;

  @ApiProperty({ example: 'A777AA77', description: 'Госномер автомобиля' })
  @IsString()
  @IsNotEmpty()
  number: string;

  @ApiProperty({ example: 12, description: 'ID водителя из системы Auth' })
  @IsInt()
  @IsNotEmpty()
  @Min(1)
  driverId: number;
}
