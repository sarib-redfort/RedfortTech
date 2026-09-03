import { IndustriesService } from './industries.service.js';
import { CreateIndustriesPageDto } from './dto/create-industries-page.dto.js';
import { UpdateIndustriesPageDto } from './dto/update-industries-page.dto.js';
import { CreateIndustryDto } from './dto/create-industry.dto.js';
import { UpdateIndustryDto } from './dto/update-industry.dto.js';
import { QueryIndustryDto } from './dto/query-industry.dto.js';
export declare class IndustriesController {
    private readonly service;
    constructor(service: IndustriesService);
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
    createPage(createPageDto: CreateIndustriesPageDto): Promise<{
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
    updatePage(updatePageDto: UpdateIndustriesPageDto): Promise<{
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
    getAdminCards(query: QueryIndustryDto): Promise<{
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
            categories: string[];
        };
    }>;
    createCard(createDto: CreateIndustryDto, file: Express.Multer.File): Promise<{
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
            categories: string[];
        };
    }>;
    updateCard(id: string, updateDto: UpdateIndustryDto, file?: Express.Multer.File): Promise<{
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
            categories: string[];
        };
    }>;
}
