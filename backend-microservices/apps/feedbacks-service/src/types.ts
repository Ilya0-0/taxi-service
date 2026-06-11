import { Feedback } from '@app/shared';

export interface FeedbackResult {
  pinnedFeedbacks: Feedback[];
  otherFeedbacks: Feedback[];
  count: number;
}
