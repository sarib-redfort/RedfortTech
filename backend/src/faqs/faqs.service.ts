import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateFaqPageDto } from './dto/create-faq-page.dto.js';
import { UpdateFaqPageDto } from './dto/update-faq-page.dto.js';
import { CreateFaqDto } from './dto/create-faq.dto.js';
import { UpdateFaqDto } from './dto/update-faq.dto.js';
import { QueryFaqDto, PublicQueryFaqDto } from './dto/query-faq.dto.js';

@Injectable()
export class FaqsService {
  constructor(private readonly prisma: PrismaService) {}

  // ==========================================
  // FAQ PAGE (SINGLE RECORD)
  // ==========================================

  async getPageFirst() {
    return this.prisma.faqPage.findFirst();
  }

  async getPage() {
    const page = await this.getPageFirst();
    if (!page) {
      throw new NotFoundException('FAQ Page content not found');
    }
    return page;
  }

  async createPage(dto: CreateFaqPageDto) {
    const existing = await this.getPageFirst();
    if (existing) {
      throw new BadRequestException(
        'FAQ Page already exists. Use PATCH to update.',
      );
    }
    return this.prisma.faqPage.create({
      data: dto,
    });
  }

  async updatePage(dto: UpdateFaqPageDto) {
    const existing = await this.getPage();
    return this.prisma.faqPage.update({
      where: { id: existing.id },
      data: dto,
    });
  }

  // ==========================================
  // FAQ CARDS (REPEATABLE CRUD)
  // ==========================================

  async createCard(dto: CreateFaqDto) {
    return this.prisma.faq.create({
      data: dto,
    });
  }

  async updateCard(id: string, dto: UpdateFaqDto) {
    await this.findOneCard(id);
    return this.prisma.faq.update({
      where: { id },
      data: dto,
    });
  }

  async findOneCard(id: string) {
    const card = await this.prisma.faq.findUnique({
      where: { id },
    });
    if (!card) {
      throw new NotFoundException(`FAQ Card with ID ${id} not found`);
    }
    return card;
  }

  async removeCard(id: string) {
    await this.findOneCard(id);
    return this.prisma.faq.delete({
      where: { id },
    });
  }

  async findAllCardsAdmin(query: QueryFaqDto) {
    const {
      page = 1,
      limit = 10,
      search,
      targetPage,
      isActive,
      sortBy = 'displayOrder',
      sortOrder = 'asc',
    } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    if (targetPage) {
      where.targetPage = targetPage;
    }

    if (search) {
      where.OR = [
        { faqName: { contains: search, mode: 'insensitive' } },
        { question: { contains: search, mode: 'insensitive' } },
        { answer: { contains: search, mode: 'insensitive' } },
        { targetPage: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.faq.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      this.prisma.faq.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
  }

  async findAllCardsPublic(query: PublicQueryFaqDto) {
    const where: any = { isActive: true };

    if (query.targetPage) {
      where.targetPage = query.targetPage;
    }

    return this.prisma.faq.findMany({
      where,
      orderBy: { displayOrder: 'asc' },
      select: {
        id: true,
        faqName: true,
        question: true,
        answer: true,
        targetPage: true,
        displayOrder: true,
        isActive: true,
      },
    });
  }
}
