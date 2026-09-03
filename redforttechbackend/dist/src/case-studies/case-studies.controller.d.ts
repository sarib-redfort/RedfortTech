import { CaseStudiesService } from './case-studies.service.js';
import { CreateCaseStudyDto } from './dto/create-case-study.dto.js';
import { UpdateCaseStudyDto } from './dto/update-case-study.dto.js';
import { QueryCaseStudyDto } from './dto/query-case-study.dto.js';
export declare class CaseStudiesController {
    private readonly service;
    constructor(service: CaseStudiesService);
    getPublicCaseStudies(): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            title: string;
            content: string;
            image: string;
            displayOrder: number;
            isActive: boolean;
            role: string;
        }[];
    }>;
    getAdminCaseStudies(query: QueryCaseStudyDto): Promise<{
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
                role: string;
            }[];
            total: number;
            page: number;
            limit: number;
            pages: number;
        };
    }>;
    getAdminCaseStudy(id: string): Promise<{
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
            role: string;
        };
    }>;
    createCaseStudy(createDto: CreateCaseStudyDto, file: Express.Multer.File): Promise<{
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
            role: string;
        };
    }>;
    updateCaseStudy(id: string, updateDto: UpdateCaseStudyDto, file?: Express.Multer.File): Promise<{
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
            role: string;
        };
    }>;
    removeCaseStudy(id: string): Promise<{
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
            role: string;
        };
    }>;
}
