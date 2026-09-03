import { Module } from '@nestjs/common';
import { HomepageController } from './homepage.controller.js';
import { HomepageService } from './homepage.service.js';
import { CloudinaryModule } from '../cloudinary/cloudinary.module.js';

@Module({
  imports: [CloudinaryModule],
  controllers: [HomepageController],
  providers: [HomepageService],
})
export class HomepageModule {}
