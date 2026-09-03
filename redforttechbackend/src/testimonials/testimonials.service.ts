import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { CreateTestimonialDto } from './dto/create-testimonial.dto.js';
import { UpdateTestimonialDto } from './dto/update-testimonial.dto.js';
import { Testimonial } from './entities/testimonial.entity.js';

@Injectable()
export class TestimonialsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async findAll(): Promise<Testimonial[]> {
    return this.prisma.testimonial.findMany({
      orderBy: {
        displayOrder: 'asc',
      },
    });
  }

  async findOne(id: string): Promise<Testimonial> {
    const testimonial = await this.prisma.testimonial.findUnique({
      where: { id },
    });
    if (!testimonial) {
      throw new NotFoundException('Testimonial not found');
    }
    return testimonial;
  }

  async create(
    createTestimonialDto: CreateTestimonialDto,
    file: Express.Multer.File,
  ): Promise<Testimonial> {
    if (!file) {
      throw new BadRequestException('Image is required');
    }

    const uploadResult = await this.cloudinaryService.uploadFile(
      file,
      'testimonials',
    );
    if (!uploadResult || !uploadResult.secure_url) {
      throw new BadRequestException('Cloudinary upload failed');
    }

    return this.prisma.testimonial.create({
      data: {
        ...createTestimonialDto,
        image: uploadResult.secure_url,
      },
    });
  }

  async update(
    id: string,
    updateTestimonialDto: UpdateTestimonialDto,
    file?: Express.Multer.File,
  ): Promise<Testimonial> {
    // Ensure testimonial exists
    await this.findOne(id);

    const updateData: any = { ...updateTestimonialDto };

    if (file) {
      const uploadResult = await this.cloudinaryService.uploadFile(
        file,
        'testimonials',
      );
      if (!uploadResult || !uploadResult.secure_url) {
        throw new BadRequestException('Cloudinary upload failed');
      }
      updateData.image = uploadResult.secure_url;
    }

    return this.prisma.testimonial.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: string): Promise<Testimonial> {
    // Ensure testimonial exists
    await this.findOne(id);

    return this.prisma.testimonial.delete({
      where: { id },
    });
  }
}
