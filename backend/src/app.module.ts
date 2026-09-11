import { Module } from '@nestjs/common';
import { ConfigModule } from './config/config.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { CloudinaryModule } from './cloudinary/cloudinary.module.js';
import { HomepageModule } from './homepage/homepage.module.js';
import { ContactModule } from './contact/contact.module.js';
import { TestimonialsModule } from './testimonials/testimonials.module.js';
import { TrustedCompaniesModule } from './trusted-companies/trusted-companies.module.js';
import { ServicesModule } from './services/services.module.js';
import { IndustriesModule } from './industries/industries.module.js';
import { ResourcesModule } from './resources/resources.module.js';
import { FaqsModule } from './faqs/faqs.module.js';
import { CaseStudiesModule } from './case-studies/case-studies.module.js';
import { AboutModule } from './about/about.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { WhyChooseUsModule } from './why-choose-us/why-choose-us.module.js';
import { EngagementModelsModule } from './engagement-models/engagement-models.module.js';
import { SettingsModule } from './settings/settings.module.js';
import { MediaModule } from './media/media.module.js';
import { HealthController } from './health/health.controller.js';

/**
 * Root application module.
 *
 * ValidationPipe is registered globally in main.ts (single source of truth).
 * ConfigModule is global — available across all feature modules without re-importing.
 */
@Module({
  imports: [
    ConfigModule, // global, loaded first
    PrismaModule, // global, provides PrismaService everywhere
    UsersModule,
    AuthModule,
    CloudinaryModule,
    HomepageModule,
    ContactModule,
    TestimonialsModule,
    TrustedCompaniesModule,
    ServicesModule,
    IndustriesModule,
    ResourcesModule,
    FaqsModule,
    CaseStudiesModule,
    AboutModule,
    WhyChooseUsModule,
    EngagementModelsModule,
    SettingsModule,
    MediaModule,
    DashboardModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
