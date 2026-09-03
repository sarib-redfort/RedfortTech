import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { CreateHomepageDto } from './dto/create-homepage.dto.js';
import { UpdateHomepageDto } from './dto/update-homepage.dto.js';
import { Homepage } from './entities/homepage.entity.js';
export declare class HomepageService {
    private readonly prisma;
    private readonly cloudinaryService;
    constructor(prisma: PrismaService, cloudinaryService: CloudinaryService);
    getFirst(): Promise<Homepage | null>;
    getHomepage(): Promise<Homepage>;
    create(createHomepageDto: CreateHomepageDto, files: {
        heroImage?: Express.Multer.File[];
        aboutImage?: Express.Multer.File[];
    }): Promise<Homepage>;
    update(updateHomepageDto: UpdateHomepageDto, files: {
        heroImage?: Express.Multer.File[];
        aboutImage?: Express.Multer.File[];
    }): Promise<Homepage>;
}
