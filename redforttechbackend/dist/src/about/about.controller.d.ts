import { AboutService } from './about.service.js';
import { CreateAboutPageDto } from './dto/create-about-page.dto.js';
import { UpdateAboutPageDto } from './dto/update-about-page.dto.js';
import { CreateAboutCardDto } from './dto/create-about-card.dto.js';
import { UpdateAboutCardDto } from './dto/update-about-card.dto.js';
export declare class AboutController {
    private readonly service;
    constructor(service: AboutService);
    getPublicAboutPage(): Promise<{
        success: boolean;
        message: string;
        data: any;
    }>;
    getPublicAboutCards(): Promise<{
        success: boolean;
        message: string;
        data: any;
    }>;
    getAdminAboutPage(): Promise<{
        success: boolean;
        message: string;
        data: any;
    }>;
    createAboutPage(createDto: CreateAboutPageDto, file: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
        data: any;
    }>;
    updateAboutPage(updateDto: UpdateAboutPageDto, file?: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
        data: any;
    }>;
    getAdminAboutCards(): Promise<{
        success: boolean;
        message: string;
        data: any;
    }>;
    createAboutCard(createDto: CreateAboutCardDto, file: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
        data: any;
    }>;
    updateAboutCard(id: string, updateDto: UpdateAboutCardDto, file?: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
        data: any;
    }>;
    removeAboutCard(id: string): Promise<{
        success: boolean;
        message: string;
        data: any;
    }>;
}
