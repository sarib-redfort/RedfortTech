import { Module } from '@nestjs/common';
import { EngagementModelsService } from './engagement-models.service.js';
import { EngagementModelsController } from './engagement-models.controller.js';

@Module({
  controllers: [EngagementModelsController],
  providers: [EngagementModelsService],
  exports: [EngagementModelsService],
})
export class EngagementModelsModule {}
