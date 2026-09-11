import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { CreateCaseStudyDto } from './dto/create-case-study.dto.js';
import { UpdateCaseStudyDto } from './dto/update-case-study.dto.js';
import { QueryCaseStudyDto } from './dto/query-case-study.dto.js';
import { CreateCaseStudiesPageDto } from './dto/create-case-studies-page.dto.js';
import { UpdateCaseStudiesPageDto } from './dto/update-case-studies-page.dto.js';

@Injectable()
export class CaseStudiesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  // ==========================================
  // CASE STUDIES PAGE (SINGLE RECORD)
  // ==========================================

  async getPageFirst() {
    return this.prisma.caseStudiesPage.findFirst();
  }

  async getPage() {
    const page = await this.getPageFirst();
    if (!page) {
      throw new NotFoundException('Case Studies Page content not found');
    }
    return page;
  }

  async createPage(dto: CreateCaseStudiesPageDto) {
    const existing = await this.getPageFirst();
    if (existing) {
      throw new BadRequestException(
        'Case Studies Page already exists. Use PATCH to update.',
      );
    }
    return this.prisma.caseStudiesPage.create({ data: dto });
  }

  async updatePage(dto: UpdateCaseStudiesPageDto) {
    const existing = await this.getPage();
    return this.prisma.caseStudiesPage.update({
      where: { id: existing.id },
      data: dto,
    });
  }

  // ==========================================
  // CASE STUDY CARDS (REPEATABLE CRUD)
  // ==========================================

  async create(dto: CreateCaseStudyDto, file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Image file is required.');
    }
    const upload = await this.cloudinaryService.uploadFile(
      file,
      'case-studies',
    );
    return this.prisma.caseStudy.create({
      data: {
        ...dto,
        image: upload.secure_url,
      },
    });
  }

  async update(
    id: string,
    dto: UpdateCaseStudyDto,
    file?: Express.Multer.File,
  ) {
    await this.findOne(id);
    const updateData: UpdateCaseStudyDto & { image?: string } = { ...dto };
    if (file) {
      const upload = await this.cloudinaryService.uploadFile(
        file,
        'case-studies',
      );
      updateData.image = upload.secure_url;
    }
    return this.prisma.caseStudy.update({
      where: { id },
      data: updateData,
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.caseStudy.findUnique({
      where: { id },
    });
    if (!item) {
      throw new NotFoundException(`Case Study with ID ${id} not found`);
    }
    return item;
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.caseStudy.delete({
      where: { id },
    });
  }

  async findAllAdmin(query: QueryCaseStudyDto) {
    const {
      page = 1,
      limit = 10,
      search,
      isActive,
      sortBy = 'displayOrder',
      sortOrder = 'asc',
    } = query;
    const skip = (page - 1) * limit;

    const where: {
      isActive?: boolean;
      OR?: Array<{
        title?: { contains: string; mode: 'insensitive' };
        role?: { contains: string; mode: 'insensitive' };
        content?: { contains: string; mode: 'insensitive' };
      }>;
    } = {};

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { role: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.caseStudy.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      this.prisma.caseStudy.count({ where }),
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
    return this.prisma.caseStudy.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
      select: {
        id: true,
        title: true,
        image: true,
        role: true,
        content: true,
        displayOrder: true,
        isActive: true,
      },
    });
  }
}
