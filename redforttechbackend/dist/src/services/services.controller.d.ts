import { ServicesService } from './services.service.js';
import { CreateServicesPageDto } from './dto/create-services-page.dto.js';
import { UpdateServicesPageDto } from './dto/update-services-page.dto.js';
import { CreateServiceDto } from './dto/create-service.dto.js';
import { UpdateServiceDto } from './dto/update-service.dto.js';
import { QueryServiceDto } from './dto/query-service.dto.js';
export declare class ServicesController {
    private readonly service;
    constructor(service: ServicesService);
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
            title: string;
            content: string;
            image: string;
            displayOrder: number;
            isActive: boolean;
            icon: string;
            categories: string[];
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
    createPage(createPageDto: CreateServicesPageDto): Promise<{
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
    updatePage(updatePageDto: UpdateServicesPageDto): Promise<{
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
    getAdminCards(query: QueryServiceDto): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
    getAdminCard(id: string): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
    createCard(createDto: CreateServiceDto, file: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
    updateCard(id: string, updateDto: UpdateServiceDto, file?: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
    removeCard(id: string): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
}
