import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { CreateServicesPageDto } from './dto/create-services-page.dto.js';
import { UpdateServicesPageDto } from './dto/update-services-page.dto.js';
import { CreateServiceDto } from './dto/create-service.dto.js';
import { UpdateServiceDto } from './dto/update-service.dto.js';
import { QueryServiceDto } from './dto/query-service.dto.js';
export declare class ServicesService {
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
    createPage(dto: CreateServicesPageDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        title: string;
    }>;
    updatePage(dto: UpdateServicesPageDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        title: string;
    }>;
    createCard(dto: CreateServiceDto, file?: Express.Multer.File): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        image: string;
        displayOrder: number;
        isActive: boolean;
        icon: string;
        categories: string[];
    }>;
    updateCard(id: string, dto: UpdateServiceDto, file?: Express.Multer.File): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        image: string;
        displayOrder: number;
        isActive: boolean;
        icon: string;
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
        icon: string;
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
        icon: string;
        categories: string[];
    }>;
    findAllCardsAdmin(query: QueryServiceDto): Promise<{
        items: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            title: string;
            content: string;
            image: string;
            displayOrder: number;
            isActive: boolean;
            icon: string;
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
        icon: string;
        categories: string[];
    }[]>;
}
