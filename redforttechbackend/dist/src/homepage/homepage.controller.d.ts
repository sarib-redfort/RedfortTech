import { HomepageService } from './homepage.service.js';
import { CreateHomepageDto } from './dto/create-homepage.dto.js';
import { UpdateHomepageDto } from './dto/update-homepage.dto.js';
export declare class HomepageController {
    private readonly homepageService;
    constructor(homepageService: HomepageService);
    getPublicHomepage(): Promise<import("./entities/homepage.entity.js").Homepage>;
    getAdminHomepage(): Promise<import("./entities/homepage.entity.js").Homepage>;
    createHomepage(createHomepageDto: CreateHomepageDto, files: {
        heroImage?: Express.Multer.File[];
        aboutImage?: Express.Multer.File[];
    }): Promise<import("./entities/homepage.entity.js").Homepage>;
    updateHomepage(updateHomepageDto: UpdateHomepageDto, files: {
        heroImage?: Express.Multer.File[];
        aboutImage?: Express.Multer.File[];
    }): Promise<import("./entities/homepage.entity.js").Homepage>;
}
