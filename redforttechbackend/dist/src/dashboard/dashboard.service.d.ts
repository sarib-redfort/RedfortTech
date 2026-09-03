import { PrismaService } from '../prisma/prisma.service.js';
export declare class DashboardService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getStats(): Promise<{
        trustedCompanies: number;
        services: number;
        industries: number;
        resources: number;
        faqs: number;
        caseStudies: number;
        testimonials: number;
        contacts: number;
    }>;
}
