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
exports.TestimonialsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_js_1 = require("../prisma/prisma.service.js");
const cloudinary_service_js_1 = require("../cloudinary/cloudinary.service.js");
let TestimonialsService = class TestimonialsService {
    prisma;
    cloudinaryService;
    constructor(prisma, cloudinaryService) {
        this.prisma = prisma;
        this.cloudinaryService = cloudinaryService;
    }
    async findAll() {
        return this.prisma.testimonial.findMany({
            orderBy: {
                displayOrder: 'asc',
            },
        });
    }
    async findOne(id) {
        const testimonial = await this.prisma.testimonial.findUnique({
            where: { id },
        });
        if (!testimonial) {
            throw new common_1.NotFoundException('Testimonial not found');
        }
        return testimonial;
    }
    async create(createTestimonialDto, file) {
        if (!file) {
            throw new common_1.BadRequestException('Image is required');
        }
        const uploadResult = await this.cloudinaryService.uploadFile(file, 'testimonials');
        if (!uploadResult || !uploadResult.secure_url) {
            throw new common_1.BadRequestException('Cloudinary upload failed');
        }
        return this.prisma.testimonial.create({
            data: {
                ...createTestimonialDto,
                image: uploadResult.secure_url,
            },
        });
    }
    async update(id, updateTestimonialDto, file) {
        await this.findOne(id);
        const updateData = { ...updateTestimonialDto };
        if (file) {
            const uploadResult = await this.cloudinaryService.uploadFile(file, 'testimonials');
            if (!uploadResult || !uploadResult.secure_url) {
                throw new common_1.BadRequestException('Cloudinary upload failed');
            }
            updateData.image = uploadResult.secure_url;
        }
        return this.prisma.testimonial.update({
            where: { id },
            data: updateData,
        });
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.testimonial.delete({
            where: { id },
        });
    }
};
exports.TestimonialsService = TestimonialsService;
exports.TestimonialsService = TestimonialsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_js_1.PrismaService,
        cloudinary_service_js_1.CloudinaryService])
], TestimonialsService);
//# sourceMappingURL=testimonials.service.js.map