import { SharedService } from './shared.service';
import { Module } from '@nestjs/common';

@Module({
  providers: [SharedService],
  exports: [SharedService],
})
export class SharedModule {}
