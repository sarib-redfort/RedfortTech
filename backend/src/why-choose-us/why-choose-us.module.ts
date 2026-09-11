import { Module } from '@nestjs/common';
import { WhyChooseUsService } from './why-choose-us.service.js';
import { WhyChooseUsController } from './why-choose-us.controller.js';

@Module({
  controllers: [WhyChooseUsController],
  providers: [WhyChooseUsService],
  exports: [WhyChooseUsService],
})
export class WhyChooseUsModule {}
