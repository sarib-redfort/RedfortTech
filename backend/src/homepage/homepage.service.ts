import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { CreateHomepageDto } from './dto/create-homepage.dto.js';
import { UpdateHomepageDto } from './dto/update-homepage.dto.js';
import { Homepage } from './entities/homepage.entity.js';

@Injectable()
export class HomepageService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async getFirst(): Promise<Homepage | null> {
    return this.prisma.homepage.findFirst();
  }

  async getHomepage(): Promise<Homepage> {
    const homepage = await this.getFirst();
    if (!homepage) {
      throw new NotFoundException('Homepage not found');
    }
    return homepage;
  }

  async create(
    createHomepageDto: CreateHomepageDto,
    files: {
      heroImage?: Express.Multer.File[];
      aboutImage?: Express.Multer.File[];
    },
  ): Promise<Homepage> {
    const existing = await this.getFirst();
    if (existing) {
      throw new BadRequestException('Homepage already exists.');
    }

    const heroImageFile = files?.heroImage?.[0];
    const aboutImageFile = files?.aboutImage?.[0];

    if (!heroImageFile) {
      throw new BadRequestException('heroImage is required');
    }
    if (!aboutImageFile) {
      throw new BadRequestException('aboutImage is required');
    }

    const heroUpload = await this.cloudinaryService.uploadFile(heroImageFile);
    const aboutUpload = await this.cloudinaryService.uploadFile(aboutImageFile);

    return this.prisma.homepage.create({
      data: {
        ...createHomepageDto,
        heroImage: heroUpload.secure_url,
        aboutImage: aboutUpload.secure_url,
      },
    });
  }

  async update(
    updateHomepageDto: UpdateHomepageDto,
    files: {
      heroImage?: Express.Multer.File[];
      aboutImage?: Express.Multer.File[];
    },
  ): Promise<Homepage> {
    const existing = await this.getFirst();
    if (!existing) {
      throw new NotFoundException('Homepage not found');
    }

    const updateData: any = { ...updateHomepageDto };

    const heroImageFile = files?.heroImage?.[0];
    if (heroImageFile) {
      const heroUpload = await this.cloudinaryService.uploadFile(heroImageFile);
      updateData.heroImage = heroUpload.secure_url;
    }

    const aboutImageFile = files?.aboutImage?.[0];
    if (aboutImageFile) {
      const aboutUpload =
        await this.cloudinaryService.uploadFile(aboutImageFile);
      updateData.aboutImage = aboutUpload.secure_url;
    }

    return this.prisma.homepage.update({
      where: { id: existing.id },
      data: updateData,
    });
  }
}
