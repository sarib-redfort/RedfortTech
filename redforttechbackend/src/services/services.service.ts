import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { CreateServicesPageDto } from './dto/create-services-page.dto.js';
import { UpdateServicesPageDto } from './dto/update-services-page.dto.js';
import { CreateServiceDto } from './dto/create-service.dto.js';
import { UpdateServiceDto } from './dto/update-service.dto.js';
import { QueryServiceDto } from './dto/query-service.dto.js';

@Injectable()
export class ServicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  // ==========================================
  // SERVICES PAGE (SINGLE RECORD)
  // ==========================================

  async getPageFirst() {
    return this.prisma.servicesPage.findFirst();
  }

  async getPage() {
    const page = await this.getPageFirst();
    if (!page) {
      throw new NotFoundException('Services Page content not found');
    }
    return page;
  }

  async createPage(dto: CreateServicesPageDto) {
    const existing = await this.getPageFirst();
    if (existing) {
      throw new BadRequestException(
        'Services Page already exists. Use PATCH to update.',
      );
    }
    return this.prisma.servicesPage.create({ data: dto });
  }

  async updatePage(dto: UpdateServicesPageDto) {
    const existing = await this.getPage();
    return this.prisma.servicesPage.update({
      where: { id: existing.id },
      data: dto,
    });
  }

  // ==========================================
  // SERVICES CARDS (REPEATABLE CRUD)
  // ==========================================

  async createCard(dto: CreateServiceDto, file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Image file is required.');
    }
    const upload = await this.cloudinaryService.uploadFile(file, 'services');
    return this.prisma.service.create({
      data: {
        ...dto,
        image: upload.secure_url,
      },
    });
  }

  async updateCard(
    id: string,
    dto: UpdateServiceDto,
    file?: Express.Multer.File,
  ) {
    await this.findOneCard(id);
    const updateData: any = { ...dto };
    if (file) {
      const upload = await this.cloudinaryService.uploadFile(file, 'services');
      updateData.image = upload.secure_url;
    }
    return this.prisma.service.update({
      where: { id },
      data: updateData,
    });
  }

  async findOneCard(id: string) {
    const card = await this.prisma.service.findUnique({ where: { id } });
    if (!card) {
      throw new NotFoundException(`Service Card with ID ${id} not found`);
    }
    return card;
  }

  async removeCard(id: string) {
    await this.findOneCard(id);
    return this.prisma.service.delete({ where: { id } });
  }

  async findAllCardsAdmin(query: QueryServiceDto) {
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
      this.prisma.service.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      this.prisma.service.count({ where }),
    ]);
    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async findAllCardsPublic() {
    return this.prisma.service.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
      select: {
        id: true,
        title: true,
        icon: true,
        image: true,
        categories: true,
        content: true,
        displayOrder: true,
        isActive: true,
      },
    });
  }
}
