import { IsBoolean } from 'class-validator';

export class UpdatePinStatusDto {
  @IsBoolean({ message: 'isPinned должен быть логического типа (true/false)' })
  isPinned: boolean;
}
