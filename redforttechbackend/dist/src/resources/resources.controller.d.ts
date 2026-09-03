import { ResourcesService } from './resources.service.js';
import { CreateResourcesPageDto } from './dto/create-resources-page.dto.js';
import { UpdateResourcesPageDto } from './dto/update-resources-page.dto.js';
import { CreateResourceDto } from './dto/create-resource.dto.js';
import { UpdateResourceDto } from './dto/update-resource.dto.js';
import { QueryResourceDto } from './dto/query-resource.dto.js';
export declare class ResourcesController {
    private readonly service;
    constructor(service: ResourcesService);
    getPublicPage(): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            description: string;
            title: string;
        };
    }>;
    getPublicCards(): Promise<{
        success: boolean;
        message: string;
        data: {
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
        }[];
    }>;
    getAdminPage(): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            description: string;
            title: string;
        };
    }>;
    createPage(createPageDto: CreateResourcesPageDto): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            description: string;
            title: string;
        };
    }>;
    updatePage(updatePageDto: UpdateResourcesPageDto): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            description: string;
            title: string;
        };
    }>;
    getAdminCards(query: QueryResourceDto): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
    getAdminCard(id: string): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
    createCard(createDto: CreateResourceDto, files: {
        authorProfileImage?: Express.Multer.File[];
        featuredCoverImage?: Express.Multer.File[];
    }): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
    updateCard(id: string, updateDto: UpdateResourceDto, files: {
        authorProfileImage?: Express.Multer.File[];
        featuredCoverImage?: Express.Multer.File[];
    }): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
    removeCard(id: string): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
}
