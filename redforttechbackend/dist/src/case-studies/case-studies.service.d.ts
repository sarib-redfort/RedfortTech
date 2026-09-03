import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { CreateCaseStudyDto } from './dto/create-case-study.dto.js';
import { UpdateCaseStudyDto } from './dto/update-case-study.dto.js';
import { QueryCaseStudyDto } from './dto/query-case-study.dto.js';
export declare class CaseStudiesService {
    private readonly prisma;
    private readonly cloudinaryService;
    constructor(prisma: PrismaService, cloudinaryService: CloudinaryService);
    create(dto: CreateCaseStudyDto, file?: Express.Multer.File): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        image: string;
        displayOrder: number;
        isActive: boolean;
        role: string;
    }>;
    update(id: string, dto: UpdateCaseStudyDto, file?: Express.Multer.File): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        image: string;
        displayOrder: number;
        isActive: boolean;
        role: string;
    }>;
    findOne(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        image: string;
        displayOrder: number;
        isActive: boolean;
        role: string;
    }>;
    remove(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        content: string;
        image: string;
        displayOrder: number;
        isActive: boolean;
        role: string;
    }>;
    findAllAdmin(query: QueryCaseStudyDto): Promise<{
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
    }>;
    findAllPublic(): Promise<{
        id: string;
        title: string;
        content: string;
        image: string;
        displayOrder: number;
        isActive: boolean;
        role: string;
    }[]>;
}
