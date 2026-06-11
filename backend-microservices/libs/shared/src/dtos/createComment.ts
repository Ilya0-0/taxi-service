import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({
    example: 'Очень быстрая подача машины, спасибо!',
    description: 'Текст комментария',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  textComment: string;
}
