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
exports.TrustedCompaniesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_js_1 = require("../prisma/prisma.service.js");
let TrustedCompaniesService = class TrustedCompaniesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createDto) {
        return this.prisma.trustedCompany.create({
            data: createDto,
        });
    }
    async update(id, updateDto) {
        await this.findOne(id);
        return this.prisma.trustedCompany.update({
            where: { id },
            data: updateDto,
        });
    }
    async findOne(id) {
        const company = await this.prisma.trustedCompany.findUnique({
            where: { id },
        });
        if (!company) {
            throw new common_1.NotFoundException(`Trusted Company with ID ${id} not found`);
        }
        return company;
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.trustedCompany.delete({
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
                { companyName: { contains: search, mode: 'insensitive' } },
                { industrySector: { contains: search, mode: 'insensitive' } },
            ];
        }
        const [items, total] = await Promise.all([
            this.prisma.trustedCompany.findMany({
                where,
                orderBy: { [sortBy]: sortOrder },
                skip,
                take: limit,
            }),
            this.prisma.trustedCompany.count({ where }),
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
        return this.prisma.trustedCompany.findMany({
            where: { isActive: true },
            orderBy: { displayOrder: 'asc' },
            select: {
                id: true,
                companyName: true,
                industrySector: true,
                displayOrder: true,
                isActive: true,
            },
        });
    }
};
exports.TrustedCompaniesService = TrustedCompaniesService;
exports.TrustedCompaniesService = TrustedCompaniesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_js_1.PrismaService])
], TrustedCompaniesService);
//# sourceMappingURL=trusted-companies.service.js.map