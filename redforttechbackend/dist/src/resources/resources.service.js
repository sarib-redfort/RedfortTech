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
exports.ResourcesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_js_1 = require("../prisma/prisma.service.js");
const cloudinary_service_js_1 = require("../cloudinary/cloudinary.service.js");
let ResourcesService = class ResourcesService {
    prisma;
    cloudinaryService;
    constructor(prisma, cloudinaryService) {
        this.prisma = prisma;
        this.cloudinaryService = cloudinaryService;
    }
    async getPageFirst() {
        return this.prisma.resourcesPage.findFirst();
    }
    async getPage() {
        const page = await this.getPageFirst();
        if (!page) {
            throw new common_1.NotFoundException('Resources Page content not found');
        }
        return page;
    }
    async createPage(dto) {
        const existing = await this.getPageFirst();
        if (existing) {
            throw new common_1.BadRequestException('Resources Page already exists. Use PATCH to update.');
        }
        return this.prisma.resourcesPage.create({
            data: dto,
        });
    }
    async updatePage(dto) {
        const existing = await this.getPage();
        return this.prisma.resourcesPage.update({
            where: { id: existing.id },
            data: dto,
        });
    }
    async createCard(dto, files) {
        const authorProfileImageFile = files?.authorProfileImage?.[0];
        const featuredCoverImageFile = files?.featuredCoverImage?.[0];
        if (!authorProfileImageFile) {
            throw new common_1.BadRequestException('authorProfileImage is required');
        }
        if (!featuredCoverImageFile) {
            throw new common_1.BadRequestException('featuredCoverImage is required');
        }
        const authorProfileUpload = await this.cloudinaryService.uploadFile(authorProfileImageFile, 'resources');
        const featuredCoverUpload = await this.cloudinaryService.uploadFile(featuredCoverImageFile, 'resources');
        return this.prisma.resource.create({
            data: {
                ...dto,
                authorProfileImage: authorProfileUpload.secure_url,
                featuredCoverImage: featuredCoverUpload.secure_url,
                publishDate: new Date(dto.publishDate),
            },
        });
    }
    async updateCard(id, dto, files) {
        await this.findOneCard(id);
        const updateData = { ...dto };
        const authorProfileImageFile = files?.authorProfileImage?.[0];
        if (authorProfileImageFile) {
            const upload = await this.cloudinaryService.uploadFile(authorProfileImageFile, 'resources');
            updateData.authorProfileImage = upload.secure_url;
        }
        const featuredCoverImageFile = files?.featuredCoverImage?.[0];
        if (featuredCoverImageFile) {
            const upload = await this.cloudinaryService.uploadFile(featuredCoverImageFile, 'resources');
            updateData.featuredCoverImage = upload.secure_url;
        }
        if (dto.publishDate) {
            updateData.publishDate = new Date(dto.publishDate);
        }
        return this.prisma.resource.update({
            where: { id },
            data: updateData,
        });
    }
    async findOneCard(id) {
        const card = await this.prisma.resource.findUnique({
            where: { id },
        });
        if (!card) {
            throw new common_1.NotFoundException(`Resource Card with ID ${id} not found`);
        }
        return card;
    }
    async removeCard(id) {
        await this.findOneCard(id);
        return this.prisma.resource.delete({
            where: { id },
        });
    }
    async findAllCardsAdmin(query) {
        const { page = 1, limit = 10, search, isActive, sortBy = 'publishDate', sortOrder = 'desc', } = query;
        const skip = (page - 1) * limit;
        const where = {};
        if (isActive !== undefined) {
            where.isActive = isActive;
        }
        if (search) {
            where.OR = [
                { resourceTitle: { contains: search, mode: 'insensitive' } },
                { authorName: { contains: search, mode: 'insensitive' } },
                { content: { contains: search, mode: 'insensitive' } },
            ];
        }
        const [items, total] = await Promise.all([
            this.prisma.resource.findMany({
                where,
                orderBy: { [sortBy]: sortOrder },
                skip,
                take: limit,
            }),
            this.prisma.resource.count({ where }),
        ]);
        return {
            items,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit),
        };
    }
    async findAllCardsPublic() {
        return this.prisma.resource.findMany({
            where: { isActive: true },
            orderBy: { publishDate: 'desc' },
            select: {
                id: true,
                resourceTitle: true,
                categories: true,
                authorName: true,
                authorDesignation: true,
                authorProfileImage: true,
                publishDate: true,
                featuredCoverImage: true,
                content: true,
                displayOrder: true,
                isActive: true,
            },
        });
    }
};
exports.ResourcesService = ResourcesService;
exports.ResourcesService = ResourcesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_js_1.PrismaService,
        cloudinary_service_js_1.CloudinaryService])
], ResourcesService);
//# sourceMappingURL=resources.service.js.map