import { PrismaService } from '../prisma/prisma.service.js';
import { CreateFaqPageDto } from './dto/create-faq-page.dto.js';
import { UpdateFaqPageDto } from './dto/update-faq-page.dto.js';
import { CreateFaqDto } from './dto/create-faq.dto.js';
import { UpdateFaqDto } from './dto/update-faq.dto.js';
import { QueryFaqDto, PublicQueryFaqDto } from './dto/query-faq.dto.js';
export declare class FaqsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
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
    createPage(dto: CreateFaqPageDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        title: string;
    }>;
    updatePage(dto: UpdateFaqPageDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        title: string;
    }>;
    createCard(dto: CreateFaqDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        displayOrder: number;
        isActive: boolean;
        faqName: string;
        question: string;
        answer: string;
        targetPage: string;
    }>;
    updateCard(id: string, dto: UpdateFaqDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        displayOrder: number;
        isActive: boolean;
        faqName: string;
        question: string;
        answer: string;
        targetPage: string;
    }>;
    findOneCard(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        displayOrder: number;
        isActive: boolean;
        faqName: string;
        question: string;
        answer: string;
        targetPage: string;
    }>;
    removeCard(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        displayOrder: number;
        isActive: boolean;
        faqName: string;
        question: string;
        answer: string;
        targetPage: string;
    }>;
    findAllCardsAdmin(query: QueryFaqDto): Promise<{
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
    }>;
    findAllCardsPublic(query: PublicQueryFaqDto): Promise<{
        id: string;
        displayOrder: number;
        isActive: boolean;
        faqName: string;
        question: string;
        answer: string;
        targetPage: string;
    }[]>;
}
