import { DashboardService } from './dashboard.service.js';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getDashboardStats(): Promise<{
        success: boolean;
        message: string;
        data: {
            trustedCompanies: number;
            services: number;
            industries: number;
            resources: number;
            faqs: number;
            caseStudies: number;
            testimonials: number;
            contacts: number;
        };
    }>;
}
