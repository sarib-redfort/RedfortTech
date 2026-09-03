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
exports.ServicesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_js_1 = require("../prisma/prisma.service.js");
const cloudinary_service_js_1 = require("../cloudinary/cloudinary.service.js");
let ServicesService = class ServicesService {
    prisma;
    cloudinaryService;
    constructor(prisma, cloudinaryService) {
        this.prisma = prisma;
        this.cloudinaryService = cloudinaryService;
    }
    async getPageFirst() {
        return this.prisma.servicesPage.findFirst();
    }
    async getPage() {
        const page = await this.getPageFirst();
        if (!page) {
            throw new common_1.NotFoundException('Services Page content not found');
        }
        return page;
    }
    async createPage(dto) {
        const existing = await this.getPageFirst();
        if (existing) {
            throw new common_1.BadRequestException('Services Page already exists. Use PATCH to update.');
        }
        return this.prisma.servicesPage.create({ data: dto });
    }
    async updatePage(dto) {
        const existing = await this.getPage();
        return this.prisma.servicesPage.update({
            where: { id: existing.id },
            data: dto,
        });
    }
    async createCard(dto, file) {
        if (!file) {
            throw new common_1.BadRequestException('Image file is required.');
        }
        const upload = await this.cloudinaryService.uploadFile(file, 'services');
        return this.prisma.service.create({
            data: {
                ...dto,
                image: upload.secure_url,
            },
        });
    }
    async updateCard(id, dto, file) {
        await this.findOneCard(id);
        const updateData = { ...dto };
        if (file) {
            const upload = await this.cloudinaryService.uploadFile(file, 'services');
            updateData.image = upload.secure_url;
        }
        return this.prisma.service.update({
            where: { id },
            data: updateData,
        });
    }
    async findOneCard(id) {
        const card = await this.prisma.service.findUnique({ where: { id } });
        if (!card) {
            throw new common_1.NotFoundException(`Service Card with ID ${id} not found`);
        }
        return card;
    }
    async removeCard(id) {
        await this.findOneCard(id);
        return this.prisma.service.delete({ where: { id } });
    }
    async findAllCardsAdmin(query) {
        const { page = 1, limit = 10, search, isActive, sortBy = 'displayOrder', sortOrder = 'asc', } = query;
        const skip = (page - 1) * limit;
        const where = {};
        if (isActive !== undefined)
            where.isActive = isActive;
        if (search) {
            where.OR = [
                { title: { contains: search, mode: 'insensitive' } },
                { content: { contains: search, mode: 'insensitive' } },
            ];
        }
        const [items, total] = await Promise.all([
            this.prisma.service.findMany({
                where,
                orderBy: { [sortBy]: sortOrder },
                skip,
                take: limit,
            }),
            this.prisma.service.count({ where }),
        ]);
        return { items, total, page, limit, pages: Math.ceil(total / limit) };
    }
    async findAllCardsPublic() {
        return this.prisma.service.findMany({
            where: { isActive: true },
            orderBy: { displayOrder: 'asc' },
            select: {
                id: true,
                title: true,
                icon: true,
                image: true,
                categories: true,
                content: true,
                displayOrder: true,
                isActive: true,
            },
        });
    }
};
exports.ServicesService = ServicesService;
exports.ServicesService = ServicesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_js_1.PrismaService,
        cloudinary_service_js_1.CloudinaryService])
], ServicesService);
//# sourceMappingURL=services.service.js.map