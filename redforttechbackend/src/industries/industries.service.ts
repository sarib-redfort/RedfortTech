import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { CreateIndustriesPageDto } from './dto/create-industries-page.dto.js';
import { UpdateIndustriesPageDto } from './dto/update-industries-page.dto.js';
import { CreateIndustryDto } from './dto/create-industry.dto.js';
import { UpdateIndustryDto } from './dto/update-industry.dto.js';
import { QueryIndustryDto } from './dto/query-industry.dto.js';

@Injectable()
export class IndustriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  // ==========================================
  // INDUSTRIES PAGE (SINGLE RECORD)
  // ==========================================

  async getPageFirst() {
    return this.prisma.industriesPage.findFirst();
  }

  async getPage() {
    const page = await this.getPageFirst();
    if (!page) {
      throw new NotFoundException('Industries Page content not found');
    }
    return page;
  }

  async createPage(dto: CreateIndustriesPageDto) {
    const existing = await this.getPageFirst();
    if (existing) {
      throw new BadRequestException(
        'Industries Page already exists. Use PATCH to update.',
      );
    }
    return this.prisma.industriesPage.create({ data: dto });
  }

  async updatePage(dto: UpdateIndustriesPageDto) {
    const existing = await this.getPage();
    return this.prisma.industriesPage.update({
      where: { id: existing.id },
      data: dto,
    });
  }

  // ==========================================
  // INDUSTRIES CARDS (REPEATABLE CRUD)
  // ==========================================

  async createCard(dto: CreateIndustryDto, file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Image file is required.');
    }
    const upload = await this.cloudinaryService.uploadFile(file, 'industries');
    return this.prisma.industry.create({
      data: { ...dto, image: upload.secure_url },
    });
  }

  async updateCard(
    id: string,
    dto: UpdateIndustryDto,
    file?: Express.Multer.File,
  ) {
    await this.findOneCard(id);
    const updateData: any = { ...dto };
    if (file) {
      const upload = await this.cloudinaryService.uploadFile(
        file,
        'industries',
      );
      updateData.image = upload.secure_url;
    }
    return this.prisma.industry.update({ where: { id }, data: updateData });
  }

  async findOneCard(id: string) {
    const card = await this.prisma.industry.findUnique({ where: { id } });
    if (!card) {
      throw new NotFoundException(`Industry Card with ID ${id} not found`);
    }
    return card;
  }

  async removeCard(id: string) {
    await this.findOneCard(id);
    return this.prisma.industry.delete({ where: { id } });
  }

  async findAllCardsAdmin(query: QueryIndustryDto) {
    const {
      page = 1,
      limit = 10,
      search,
      isActive,
      sortBy = 'displayOrder',
      sortOrder = 'asc',
    } = query;
    const skip = (page - 1) * limit;
    const where: any = {};
    if (isActive !== undefined) where.isActive = isActive;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }
    const [items, total] = await Promise.all([
      this.prisma.industry.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      this.prisma.industry.count({ where }),
    ]);
    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async findAllCardsPublic() {
    return this.prisma.industry.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
      select: {
        id: true,
        title: true,
        image: true,
        categories: true,
        content: true,
        displayOrder: true,
        isActive: true,
      },
    });
  }
}
