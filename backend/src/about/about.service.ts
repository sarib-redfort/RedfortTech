import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { CreateAboutPageDto } from './dto/create-about-page.dto.js';
import { UpdateAboutPageDto } from './dto/update-about-page.dto.js';
import { CreateAboutCardDto } from './dto/create-about-card.dto.js';
import { UpdateAboutCardDto } from './dto/update-about-card.dto.js';

@Injectable()
export class AboutService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  // ==========================================
  // ABOUT PAGE (SINGLE RECORD)
  // ==========================================

  async getAboutPageFirst() {
    return this.prisma.aboutPage.findFirst();
  }

  async getAboutPage() {
    const page = await this.getAboutPageFirst();
    if (!page) {
      throw new NotFoundException('About Page content not found');
    }
    return page;
  }

  async createAboutPage(dto: CreateAboutPageDto, file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Image file is required.');
    }
    const existing = await this.getAboutPageFirst();
    if (existing) {
      throw new BadRequestException(
        'About Page already exists. Use PATCH to update.',
      );
    }
    const upload = await this.cloudinaryService.uploadFile(file, 'about');
    return this.prisma.aboutPage.create({
      data: { ...dto, image: upload.secure_url },
    });
  }

  async updateAboutPage(dto: UpdateAboutPageDto, file?: Express.Multer.File) {
    const existing = await this.getAboutPage();
    const updateData: Prisma.AboutPageUpdateInput = { ...dto };
    if (file) {
      const upload = await this.cloudinaryService.uploadFile(file, 'about');
      updateData.image = upload.secure_url;
    }
    return this.prisma.aboutPage.update({
      where: { id: existing.id },
      data: updateData,
    });
  }

  // ==========================================
  // ABOUT CARDS (REPEATABLE CRUD)
  // ==========================================

  async createAboutCard(dto: CreateAboutCardDto, file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Image file is required.');
    }
    const upload = await this.cloudinaryService.uploadFile(file, 'about');
    return this.prisma.aboutCard.create({
      data: { ...dto, image: upload.secure_url },
    });
  }

  async updateAboutCard(
    id: string,
    dto: UpdateAboutCardDto,
    file?: Express.Multer.File,
  ) {
    await this.findOneAboutCard(id);
    const updateData: Prisma.AboutCardUpdateInput = { ...dto };
    if (file) {
      const upload = await this.cloudinaryService.uploadFile(file, 'about');
      updateData.image = upload.secure_url;
    }
    return this.prisma.aboutCard.update({ where: { id }, data: updateData });
  }

  async findOneAboutCard(id: string) {
    const card = await this.prisma.aboutCard.findUnique({ where: { id } });
    if (!card) {
      throw new NotFoundException(`About Card with ID ${id} not found`);
    }
    return card;
  }

  async removeAboutCard(id: string) {
    await this.findOneAboutCard(id);
    return this.prisma.aboutCard.delete({ where: { id } });
  }

  async findAllAboutCards() {
    return this.prisma.aboutCard.findMany({
      orderBy: { displayOrder: 'asc' },
    });
  }
}
