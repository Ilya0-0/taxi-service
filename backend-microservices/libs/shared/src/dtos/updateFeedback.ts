import { CreateFeedbackDto } from './createFeedback';
import { PartialType } from '@nestjs/swagger';

export class UpdateFeedbackDto extends PartialType(CreateFeedbackDto) {}
