import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTrustedCompanyDto } from './dto/create-trusted-company.dto.js';
import { UpdateTrustedCompanyDto } from './dto/update-trusted-company.dto.js';
import { QueryTrustedCompanyDto } from './dto/query-trusted-company.dto.js';
export declare class TrustedCompaniesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(createDto: CreateTrustedCompanyDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        displayOrder: number;
        companyName: string;
        industrySector: string;
        isActive: boolean;
    }>;
    update(id: string, updateDto: UpdateTrustedCompanyDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        displayOrder: number;
        companyName: string;
        industrySector: string;
        isActive: boolean;
    }>;
    findOne(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        displayOrder: number;
        companyName: string;
        industrySector: string;
        isActive: boolean;
    }>;
    remove(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        displayOrder: number;
        companyName: string;
        industrySector: string;
        isActive: boolean;
    }>;
    findAllAdmin(query: QueryTrustedCompanyDto): Promise<{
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
    }>;
    findAllPublic(): Promise<{
        id: string;
        displayOrder: number;
        companyName: string;
        industrySector: string;
        isActive: boolean;
    }[]>;
}
