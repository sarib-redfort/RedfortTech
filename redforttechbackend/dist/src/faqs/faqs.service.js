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
exports.FaqsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_js_1 = require("../prisma/prisma.service.js");
let FaqsService = class FaqsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getPageFirst() {
        return this.prisma.faqPage.findFirst();
    }
    async getPage() {
        const page = await this.getPageFirst();
        if (!page) {
            throw new common_1.NotFoundException('FAQ Page content not found');
        }
        return page;
    }
    async createPage(dto) {
        const existing = await this.getPageFirst();
        if (existing) {
            throw new common_1.BadRequestException('FAQ Page already exists. Use PATCH to update.');
        }
        return this.prisma.faqPage.create({
            data: dto,
        });
    }
    async updatePage(dto) {
        const existing = await this.getPage();
        return this.prisma.faqPage.update({
            where: { id: existing.id },
            data: dto,
        });
    }
    async createCard(dto) {
        return this.prisma.faq.create({
            data: dto,
        });
    }
    async updateCard(id, dto) {
        await this.findOneCard(id);
        return this.prisma.faq.update({
            where: { id },
            data: dto,
        });
    }
    async findOneCard(id) {
        const card = await this.prisma.faq.findUnique({
            where: { id },
        });
        if (!card) {
            throw new common_1.NotFoundException(`FAQ Card with ID ${id} not found`);
        }
        return card;
    }
    async removeCard(id) {
        await this.findOneCard(id);
        return this.prisma.faq.delete({
            where: { id },
        });
    }
    async findAllCardsAdmin(query) {
        const { page = 1, limit = 10, search, targetPage, isActive, sortBy = 'displayOrder', sortOrder = 'asc', } = query;
        const skip = (page - 1) * limit;
        const where = {};
        if (isActive !== undefined) {
            where.isActive = isActive;
        }
        if (targetPage) {
            where.targetPage = targetPage;
        }
        if (search) {
            where.OR = [
                { faqName: { contains: search, mode: 'insensitive' } },
                { question: { contains: search, mode: 'insensitive' } },
                { answer: { contains: search, mode: 'insensitive' } },
                { targetPage: { contains: search, mode: 'insensitive' } },
            ];
        }
        const [items, total] = await Promise.all([
            this.prisma.faq.findMany({
                where,
                orderBy: { [sortBy]: sortOrder },
                skip,
                take: limit,
            }),
            this.prisma.faq.count({ where }),
        ]);
        return {
            items,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit),
        };
    }
    async findAllCardsPublic(query) {
        const where = { isActive: true };
        if (query.targetPage) {
            where.targetPage = query.targetPage;
        }
        return this.prisma.faq.findMany({
            where,
            orderBy: { displayOrder: 'asc' },
            select: {
                id: true,
                faqName: true,
                question: true,
                answer: true,
                targetPage: true,
                displayOrder: true,
                isActive: true,
            },
        });
    }
};
exports.FaqsService = FaqsService;
exports.FaqsService = FaqsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_js_1.PrismaService])
], FaqsService);
//# sourceMappingURL=faqs.service.js.map