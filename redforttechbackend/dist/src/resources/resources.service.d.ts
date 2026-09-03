import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { CreateResourcesPageDto } from './dto/create-resources-page.dto.js';
import { UpdateResourcesPageDto } from './dto/update-resources-page.dto.js';
import { CreateResourceDto } from './dto/create-resource.dto.js';
import { UpdateResourceDto } from './dto/update-resource.dto.js';
import { QueryResourceDto } from './dto/query-resource.dto.js';
export declare class ResourcesService {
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
    createPage(dto: CreateResourcesPageDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        title: string;
    }>;
    updatePage(dto: UpdateResourcesPageDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        title: string;
    }>;
    createCard(dto: CreateResourceDto, files?: {
        authorProfileImage?: Express.Multer.File[];
        featuredCoverImage?: Express.Multer.File[];
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        content: string;
        displayOrder: number;
        isActive: boolean;
        categories: string[];
        resourceTitle: string;
        authorName: string;
        authorDesignation: string;
        authorProfileImage: string;
        publishDate: Date;
        featuredCoverImage: string;
    }>;
    updateCard(id: string, dto: UpdateResourceDto, files?: {
        authorProfileImage?: Express.Multer.File[];
        featuredCoverImage?: Express.Multer.File[];
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        content: string;
        displayOrder: number;
        isActive: boolean;
        categories: string[];
        resourceTitle: string;
        authorName: string;
        authorDesignation: string;
        authorProfileImage: string;
        publishDate: Date;
        featuredCoverImage: string;
    }>;
    findOneCard(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        content: string;
        displayOrder: number;
        isActive: boolean;
        categories: string[];
        resourceTitle: string;
        authorName: string;
        authorDesignation: string;
        authorProfileImage: string;
        publishDate: Date;
        featuredCoverImage: string;
    }>;
    removeCard(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        content: string;
        displayOrder: number;
        isActive: boolean;
        categories: string[];
        resourceTitle: string;
        authorName: string;
        authorDesignation: string;
        authorProfileImage: string;
        publishDate: Date;
        featuredCoverImage: string;
    }>;
    findAllCardsAdmin(query: QueryResourceDto): Promise<{
        items: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            content: string;
            displayOrder: number;
            isActive: boolean;
            categories: string[];
            resourceTitle: string;
            authorName: string;
            authorDesignation: string;
            authorProfileImage: string;
            publishDate: Date;
            featuredCoverImage: string;
        }[];
        total: number;
        page: number;
        limit: number;
        pages: number;
    }>;
    findAllCardsPublic(): Promise<{
        id: string;
        content: string;
        displayOrder: number;
        isActive: boolean;
        categories: string[];
        resourceTitle: string;
        authorName: string;
        authorDesignation: string;
        authorProfileImage: string;
        publishDate: Date;
        featuredCoverImage: string;
    }[]>;
}
