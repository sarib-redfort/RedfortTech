import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const [
      trustedCompanies,
      services,
      industries,
      resources,
      faqs,
      caseStudies,
      testimonials,
      contacts,
    ] = await Promise.all([
      this.prisma.trustedCompany.count(),
      this.prisma.service.count(),
      this.prisma.industry.count(),
      this.prisma.resource.count(),
      this.prisma.faq.count(),
      this.prisma.caseStudy.count(),
      this.prisma.testimonial.count(),
      this.prisma.contact.count(),
    ]);

    return {
      trustedCompanies,
      services,
      industries,
      resources,
      faqs,
      caseStudies,
      testimonials,
      contacts,
    };
  }
}
