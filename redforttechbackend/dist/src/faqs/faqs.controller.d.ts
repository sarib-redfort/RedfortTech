import { FaqsService } from './faqs.service.js';
import { CreateFaqPageDto } from './dto/create-faq-page.dto.js';
import { UpdateFaqPageDto } from './dto/update-faq-page.dto.js';
import { CreateFaqDto } from './dto/create-faq.dto.js';
import { UpdateFaqDto } from './dto/update-faq.dto.js';
import { QueryFaqDto, PublicQueryFaqDto } from './dto/query-faq.dto.js';
export declare class FaqsController {
    private readonly service;
    constructor(service: FaqsService);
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
    getPublicCards(query: PublicQueryFaqDto): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            displayOrder: number;
            isActive: boolean;
            faqName: string;
            question: string;
            answer: string;
            targetPage: string;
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
    createPage(createPageDto: CreateFaqPageDto): Promise<{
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
    updatePage(updatePageDto: UpdateFaqPageDto): Promise<{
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
    getAdminCards(query: QueryFaqDto): Promise<{
        success: boolean;
        message: string;
        data: {
            items: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                displayOrder: number;
                isActive: boolean;
                faqName: string;
                question: string;
                answer: string;
                targetPage: string;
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
            displayOrder: number;
            isActive: boolean;
            faqName: string;
            question: string;
            answer: string;
            targetPage: string;
        };
    }>;
    createCard(createDto: CreateFaqDto): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            displayOrder: number;
            isActive: boolean;
            faqName: string;
            question: string;
            answer: string;
            targetPage: string;
        };
    }>;
    updateCard(id: string, updateDto: UpdateFaqDto): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            displayOrder: number;
            isActive: boolean;
            faqName: string;
            question: string;
            answer: string;
            targetPage: string;
        };
    }>;
    removeCard(id: string): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            displayOrder: number;
            isActive: boolean;
            faqName: string;
            question: string;
            answer: string;
            targetPage: string;
        };
    }>;
}
