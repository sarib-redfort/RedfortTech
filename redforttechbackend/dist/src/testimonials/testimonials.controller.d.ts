import { TestimonialsService } from './testimonials.service.js';
import { CreateTestimonialDto } from './dto/create-testimonial.dto.js';
import { UpdateTestimonialDto } from './dto/update-testimonial.dto.js';
export declare class TestimonialsController {
    private readonly testimonialsService;
    constructor(testimonialsService: TestimonialsService);
    getPublicTestimonials(): Promise<import("./entities/testimonial.entity.js").Testimonial[]>;
    getAdminTestimonials(): Promise<import("./entities/testimonial.entity.js").Testimonial[]>;
    getAdminTestimonial(id: string): Promise<import("./entities/testimonial.entity.js").Testimonial>;
    createTestimonial(createTestimonialDto: CreateTestimonialDto, file: Express.Multer.File): Promise<import("./entities/testimonial.entity.js").Testimonial>;
    updateTestimonial(id: string, updateTestimonialDto: UpdateTestimonialDto, file?: Express.Multer.File): Promise<import("./entities/testimonial.entity.js").Testimonial>;
    removeTestimonial(id: string): Promise<import("./entities/testimonial.entity.js").Testimonial>;
}
