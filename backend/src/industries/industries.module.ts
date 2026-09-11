import { Module } from '@nestjs/common';
import { IndustriesService } from './industries.service.js';
import { IndustriesController } from './industries.controller.js';
import { CloudinaryModule } from '../cloudinary/cloudinary.module.js';

@Module({
  imports: [CloudinaryModule],
  controllers: [IndustriesController],
  providers: [IndustriesService],
  exports: [IndustriesService],
})
export class IndustriesModule {}
