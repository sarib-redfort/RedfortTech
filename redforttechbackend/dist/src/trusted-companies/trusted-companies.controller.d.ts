import { TrustedCompaniesService } from './trusted-companies.service.js';
import { CreateTrustedCompanyDto } from './dto/create-trusted-company.dto.js';
import { UpdateTrustedCompanyDto } from './dto/update-trusted-company.dto.js';
import { QueryTrustedCompanyDto } from './dto/query-trusted-company.dto.js';
export declare class TrustedCompaniesController {
    private readonly service;
    constructor(service: TrustedCompaniesService);
    getPublicCompanies(): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            displayOrder: number;
            companyName: string;
            industrySector: string;
            isActive: boolean;
        }[];
    }>;
    getAdminCompanies(query: QueryTrustedCompanyDto): Promise<{
        success: boolean;
        message: string;
        data: {
            items: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                displayOrder: number;
                companyName: string;
                industrySector: string;
                isActive: boolean;
            }[];
            total: number;
            page: number;
            limit: number;
            pages: number;
        };
    }>;
    getAdminCompany(id: string): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            displayOrder: number;
            companyName: string;
            industrySector: string;
            isActive: boolean;
        };
    }>;
    createCompany(createDto: CreateTrustedCompanyDto): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            displayOrder: number;
            companyName: string;
            industrySector: string;
            isActive: boolean;
        };
    }>;
    updateCompany(id: string, updateDto: UpdateTrustedCompanyDto): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            displayOrder: number;
            companyName: string;
            industrySector: string;
            isActive: boolean;
        };
    }>;
    removeCompany(id: string): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            displayOrder: number;
            companyName: string;
            industrySector: string;
            isActive: boolean;
        };
    }>;
}
