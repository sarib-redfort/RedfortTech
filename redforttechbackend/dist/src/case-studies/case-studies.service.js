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
exports.CaseStudiesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_js_1 = require("../prisma/prisma.service.js");
const cloudinary_service_js_1 = require("../cloudinary/cloudinary.service.js");
let CaseStudiesService = class CaseStudiesService {
    prisma;
    cloudinaryService;
    constructor(prisma, cloudinaryService) {
        this.prisma = prisma;
        this.cloudinaryService = cloudinaryService;
    }
    async create(dto, file) {
        if (!file) {
            throw new common_1.BadRequestException('Image file is required.');
        }
        const upload = await this.cloudinaryService.uploadFile(file, 'case-studies');
        return this.prisma.caseStudy.create({
            data: {
                ...dto,
                image: upload.secure_url,
            },
        });
    }
    async update(id, dto, file) {
        await this.findOne(id);
        const updateData = { ...dto };
        if (file) {
            const upload = await this.cloudinaryService.uploadFile(file, 'case-studies');
            updateData.image = upload.secure_url;
        }
        return this.prisma.caseStudy.update({
            where: { id },
            data: updateData,
        });
    }
    async findOne(id) {
        const item = await this.prisma.caseStudy.findUnique({
            where: { id },
        });
        if (!item) {
            throw new common_1.NotFoundException(`Case Study with ID ${id} not found`);
        }
        return item;
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.caseStudy.delete({
            where: { id },
        });
    }
    async findAllAdmin(query) {
        const { page = 1, limit = 10, search, isActive, sortBy = 'displayOrder', sortOrder = 'asc', } = query;
        const skip = (page - 1) * limit;
        const where = {};
        if (isActive !== undefined) {
            where.isActive = isActive;
        }
        if (search) {
            where.OR = [
                { title: { contains: search, mode: 'insensitive' } },
                { role: { contains: search, mode: 'insensitive' } },
                { content: { contains: search, mode: 'insensitive' } },
            ];
        }
        const [items, total] = await Promise.all([
            this.prisma.caseStudy.findMany({
                where,
                orderBy: { [sortBy]: sortOrder },
                skip,
                take: limit,
            }),
            this.prisma.caseStudy.count({ where }),
        ]);
        return {
            items,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit),
        };
    }
    async findAllPublic() {
        return this.prisma.caseStudy.findMany({
            where: { isActive: true },
            orderBy: { displayOrder: 'asc' },
            select: {
                id: true,
                title: true,
                image: true,
                role: true,
                content: true,
                displayOrder: true,
                isActive: true,
            },
        });
    }
};
exports.CaseStudiesService = CaseStudiesService;
exports.CaseStudiesService = CaseStudiesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_js_1.PrismaService,
        cloudinary_service_js_1.CloudinaryService])
], CaseStudiesService);
//# sourceMappingURL=case-studies.service.js.map