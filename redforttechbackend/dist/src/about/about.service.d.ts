import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { CreateAboutPageDto } from './dto/create-about-page.dto.js';
import { UpdateAboutPageDto } from './dto/update-about-page.dto.js';
import { CreateAboutCardDto } from './dto/create-about-card.dto.js';
import { UpdateAboutCardDto } from './dto/update-about-card.dto.js';
export declare class AboutService {
    private readonly prisma;
    private readonly cloudinaryService;
    constructor(prisma: PrismaService, cloudinaryService: CloudinaryService);
    getAboutPageFirst(): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        image: string;
        aboutHeading: string;
        aboutDescription: string;
        missionHeading: string;
        missionDescription: string;
    } | null>;
    getAboutPage(): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        image: string;
        aboutHeading: string;
        aboutDescription: string;
        missionHeading: string;
        missionDescription: string;
    }>;
    createAboutPage(dto: CreateAboutPageDto, file?: Express.Multer.File): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        image: string;
        aboutHeading: string;
        aboutDescription: string;
        missionHeading: string;
        missionDescription: string;
    }>;
    updateAboutPage(dto: UpdateAboutPageDto, file?: Express.Multer.File): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        image: string;
        aboutHeading: string;
        aboutDescription: string;
        missionHeading: string;
        missionDescription: string;
    }>;
    createAboutCard(dto: CreateAboutCardDto, file?: Express.Multer.File): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        image: string;
        displayOrder: number;
        heading: string;
    }>;
    updateAboutCard(id: string, dto: UpdateAboutCardDto, file?: Express.Multer.File): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        image: string;
        displayOrder: number;
        heading: string;
    }>;
    findOneAboutCard(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        image: string;
        displayOrder: number;
        heading: string;
    }>;
    removeAboutCard(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        image: string;
        displayOrder: number;
        heading: string;
    }>;
    findAllAboutCards(): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        image: string;
        displayOrder: number;
        heading: string;
    }[]>;
}
