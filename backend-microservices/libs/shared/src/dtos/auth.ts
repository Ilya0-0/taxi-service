import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class AuthInputDto {
  @ApiProperty({
    example: 'user@gmail.com',
  })
  @IsNotEmpty()
  @IsString()
  email: string;

  @ApiProperty({
    example: 'secret-password',
  })
  @IsNotEmpty()
  @IsString()
  password: string;
}
