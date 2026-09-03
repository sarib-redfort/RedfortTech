import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { CreateTestimonialDto } from './dto/create-testimonial.dto.js';
import { UpdateTestimonialDto } from './dto/update-testimonial.dto.js';
import { Testimonial } from './entities/testimonial.entity.js';
export declare class TestimonialsService {
    private readonly prisma;
    private readonly cloudinaryService;
    constructor(prisma: PrismaService, cloudinaryService: CloudinaryService);
    findAll(): Promise<Testimonial[]>;
    findOne(id: string): Promise<Testimonial>;
    create(createTestimonialDto: CreateTestimonialDto, file: Express.Multer.File): Promise<Testimonial>;
    update(id: string, updateTestimonialDto: UpdateTestimonialDto, file?: Express.Multer.File): Promise<Testimonial>;
    remove(id: string): Promise<Testimonial>;
}
