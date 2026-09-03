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
exports.AboutService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_js_1 = require("../prisma/prisma.service.js");
const cloudinary_service_js_1 = require("../cloudinary/cloudinary.service.js");
let AboutService = class AboutService {
    prisma;
    cloudinaryService;
    constructor(prisma, cloudinaryService) {
        this.prisma = prisma;
        this.cloudinaryService = cloudinaryService;
    }
    async getAboutPageFirst() {
        return this.prisma.aboutPage.findFirst();
    }
    async getAboutPage() {
        const page = await this.getAboutPageFirst();
        if (!page) {
            throw new common_1.NotFoundException('About Page content not found');
        }
        return page;
    }
    async createAboutPage(dto, file) {
        if (!file) {
            throw new common_1.BadRequestException('Image file is required.');
        }
        const existing = await this.getAboutPageFirst();
        if (existing) {
            throw new common_1.BadRequestException('About Page already exists. Use PATCH to update.');
        }
        const upload = await this.cloudinaryService.uploadFile(file, 'about');
        return this.prisma.aboutPage.create({
            data: { ...dto, image: upload.secure_url },
        });
    }
    async updateAboutPage(dto, file) {
        const existing = await this.getAboutPage();
        const updateData = { ...dto };
        if (file) {
            const upload = await this.cloudinaryService.uploadFile(file, 'about');
            updateData.image = upload.secure_url;
        }
        return this.prisma.aboutPage.update({
            where: { id: existing.id },
            data: updateData,
        });
    }
    async createAboutCard(dto, file) {
        if (!file) {
            throw new common_1.BadRequestException('Image file is required.');
        }
        const upload = await this.cloudinaryService.uploadFile(file, 'about');
        return this.prisma.aboutCard.create({
            data: { ...dto, image: upload.secure_url },
        });
    }
    async updateAboutCard(id, dto, file) {
        await this.findOneAboutCard(id);
        const updateData = { ...dto };
        if (file) {
            const upload = await this.cloudinaryService.uploadFile(file, 'about');
            updateData.image = upload.secure_url;
        }
        return this.prisma.aboutCard.update({ where: { id }, data: updateData });
    }
    async findOneAboutCard(id) {
        const card = await this.prisma.aboutCard.findUnique({ where: { id } });
        if (!card) {
            throw new common_1.NotFoundException(`About Card with ID ${id} not found`);
        }
        return card;
    }
    async removeAboutCard(id) {
        await this.findOneAboutCard(id);
        return this.prisma.aboutCard.delete({ where: { id } });
    }
    async findAllAboutCards() {
        return this.prisma.aboutCard.findMany({
            orderBy: { displayOrder: 'asc' },
        });
    }
};
exports.AboutService = AboutService;
exports.AboutService = AboutService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_js_1.PrismaService,
        cloudinary_service_js_1.CloudinaryService])
], AboutService);
//# sourceMappingURL=about.service.js.map