import { Module } from '@nestjs/common';
import { CaseStudiesService } from './case-studies.service.js';
import { CaseStudiesController } from './case-studies.controller.js';
import { CloudinaryModule } from '../cloudinary/cloudinary.module.js';

@Module({
  imports: [CloudinaryModule],
  controllers: [CaseStudiesController],
  providers: [CaseStudiesService],
  exports: [CaseStudiesService],
})
export class CaseStudiesModule {}
