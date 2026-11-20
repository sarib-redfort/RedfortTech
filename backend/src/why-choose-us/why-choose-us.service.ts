import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateWhyChooseUsCardDto } from './dto/create-why-choose-us-card.dto.js';
import { UpdateWhyChooseUsCardDto } from './dto/update-why-choose-us-card.dto.js';
import { QueryWhyChooseUsCardDto } from './dto/query-why-choose-us-card.dto.js';

/**
 * "Why choose us" feature cards.
 *
 * The section heading and the counter statistics live on the Homepage record,
 * so this service only owns the repeatable cards beneath them.
 */
@Injectable()
export class WhyChooseUsService {
  constructor(private readonly prisma: PrismaService) {}

  async createCard(dto: CreateWhyChooseUsCardDto) {
    return this.prisma.whyChooseUsCard.create({ data: dto });
  }

  async findOneCard(id: string) {
    const card = await this.prisma.whyChooseUsCard.findUnique({
      where: { id },
    });
    if (!card) {
      throw new NotFoundException(`Why Choose Us card with ID ${id} not found`);
    }
    return card;
  }

  async updateCard(id: string, dto: UpdateWhyChooseUsCardDto) {
    await this.findOneCard(id);
    return this.prisma.whyChooseUsCard.update({ where: { id }, data: dto });
  }

  async removeCard(id: string) {
    await this.findOneCard(id);
    return this.prisma.whyChooseUsCard.delete({ where: { id } });
  }

  async findAllCardsAdmin(query: QueryWhyChooseUsCardDto) {
    const {
      page = 1,
      limit = 50,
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
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.whyChooseUsCard.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      this.prisma.whyChooseUsCard.count({ where }),
    ]);

    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async findAllCardsPublic() {
    return this.prisma.whyChooseUsCard.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
      select: {
        id: true,
        icon: true,
        title: true,
        description: true,
        displayOrder: true,
        isActive: true,
      },
    });
  }
}
