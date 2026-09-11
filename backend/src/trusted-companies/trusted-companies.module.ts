import { Module } from '@nestjs/common';
import { TrustedCompaniesService } from './trusted-companies.service.js';
import { TrustedCompaniesController } from './trusted-companies.controller.js';

@Module({
  controllers: [TrustedCompaniesController],
  providers: [TrustedCompaniesService],
  exports: [TrustedCompaniesService],
})
export class TrustedCompaniesModule {}
