import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { CreateIndustriesPageDto } from './dto/create-industries-page.dto.js';
import { UpdateIndustriesPageDto } from './dto/update-industries-page.dto.js';
import { CreateIndustryDto } from './dto/create-industry.dto.js';
import { UpdateIndustryDto } from './dto/update-industry.dto.js';
import { QueryIndustryDto } from './dto/query-industry.dto.js';
export declare class IndustriesService {
    private readonly prisma;
    private readonly cloudinaryService;
    constructor(prisma: PrismaService, cloudinaryService: CloudinaryService);
    getPageFirst(): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        title: string;
    } | null>;
    getPage(): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        title: string;
    }>;
    createPage(dto: CreateIndustriesPageDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        title: string;
    }>;
    updatePage(dto: UpdateIndustriesPageDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        title: string;
    }>;
    createCard(dto: CreateIndustryDto, file?: Express.Multer.File): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        image: string;
        displayOrder: number;
        isActive: boolean;
        categories: string[];
    }>;
    updateCard(id: string, dto: UpdateIndustryDto, file?: Express.Multer.File): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        image: string;
        displayOrder: number;
        isActive: boolean;
        categories: string[];
    }>;
    findOneCard(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        image: string;
        displayOrder: number;
        isActive: boolean;
        categories: string[];
    }>;
    removeCard(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        image: string;
        displayOrder: number;
        isActive: boolean;
        categories: string[];
    }>;
    findAllCardsAdmin(query: QueryIndustryDto): Promise<{
        items: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            title: string;
            content: string;
            image: string;
            displayOrder: number;
            isActive: boolean;
            categories: string[];
        }[];
        total: number;
        page: number;
        limit: number;
        pages: number;
    }>;
    findAllCardsPublic(): Promise<{
        id: string;
        title: string;
        content: string;
        image: string;
        displayOrder: number;
        isActive: boolean;
        categories: string[];
    }[]>;
}
