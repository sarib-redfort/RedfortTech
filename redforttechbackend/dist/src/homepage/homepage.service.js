"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HomepageService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_js_1 = require("../prisma/prisma.service.js");
const cloudinary_service_js_1 = require("../cloudinary/cloudinary.service.js");
let HomepageService = class HomepageService {
    prisma;
    cloudinaryService;
    constructor(prisma, cloudinaryService) {
        this.prisma = prisma;
        this.cloudinaryService = cloudinaryService;
    }
    async getFirst() {
        return this.prisma.homepage.findFirst();
    }
    async getHomepage() {
        const homepage = await this.getFirst();
        if (!homepage) {
            throw new common_1.NotFoundException('Homepage not found');
        }
        return homepage;
    }
    async create(createHomepageDto, files) {
        const existing = await this.getFirst();
        if (existing) {
            throw new common_1.BadRequestException('Homepage already exists.');
        }
        const heroImageFile = files?.heroImage?.[0];
        const aboutImageFile = files?.aboutImage?.[0];
        if (!heroImageFile) {
            throw new common_1.BadRequestException('heroImage is required');
        }
        if (!aboutImageFile) {
            throw new common_1.BadRequestException('aboutImage is required');
        }
        const heroUpload = await this.cloudinaryService.uploadFile(heroImageFile);
        const aboutUpload = await this.cloudinaryService.uploadFile(aboutImageFile);
        return this.prisma.homepage.create({
            data: {
                ...createHomepageDto,
                heroImage: heroUpload.secure_url,
                aboutImage: aboutUpload.secure_url,
            },
        });
    }
    async update(updateHomepageDto, files) {
        const existing = await this.getFirst();
        if (!existing) {
            throw new common_1.NotFoundException('Homepage not found');
        }
        const updateData = { ...updateHomepageDto };
        const heroImageFile = files?.heroImage?.[0];
        if (heroImageFile) {
            const heroUpload = await this.cloudinaryService.uploadFile(heroImageFile);
            updateData.heroImage = heroUpload.secure_url;
        }
        const aboutImageFile = files?.aboutImage?.[0];
        if (aboutImageFile) {
            const aboutUpload = await this.cloudinaryService.uploadFile(aboutImageFile);
            updateData.aboutImage = aboutUpload.secure_url;
        }
        return this.prisma.homepage.update({
            where: { id: existing.id },
            data: updateData,
        });
    }
};
exports.HomepageService = HomepageService;
exports.HomepageService = HomepageService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_js_1.PrismaService,
        cloudinary_service_js_1.CloudinaryService])
], HomepageService);
//# sourceMappingURL=homepage.service.js.map