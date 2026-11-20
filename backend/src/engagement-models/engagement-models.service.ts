import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateEngagementModelDto } from './dto/create-engagement-model.dto.js';
import { UpdateEngagementModelDto } from './dto/update-engagement-model.dto.js';
import { QueryEngagementModelDto } from './dto/query-engagement-model.dto.js';

/**
 * Engagement models — the delivery options offered to clients.
 *
 * The section heading lives on the Homepage record; this service owns the
 * repeatable model cards.
 */
@Injectable()
export class EngagementModelsService {
  constructor(private readonly prisma: PrismaService) {}

  async createCard(dto: CreateEngagementModelDto) {
    return this.prisma.engagementModel.create({ data: dto });
  }

  async findOneCard(id: string) {
    const card = await this.prisma.engagementModel.findUnique({
      where: { id },
    });
    if (!card) {
      throw new NotFoundException(`Engagement model with ID ${id} not found`);
    }
    return card;
  }

  async updateCard(id: string, dto: UpdateEngagementModelDto) {
    await this.findOneCard(id);
    return this.prisma.engagementModel.update({ where: { id }, data: dto });
  }

  async removeCard(id: string) {
    await this.findOneCard(id);
    return this.prisma.engagementModel.delete({ where: { id } });
  }

  async findAllCardsAdmin(query: QueryEngagementModelDto) {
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
      this.prisma.engagementModel.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      this.prisma.engagementModel.count({ where }),
    ]);

    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async findAllCardsPublic() {
    return this.prisma.engagementModel.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
      select: {
        id: true,
        title: true,
        badge: true,
        description: true,
        bestFor: true,
        deliverables: true,
        pricingStructure: true,
        keyBenefit: true,
        idealTeamSize: true,
        displayOrder: true,
        isActive: true,
      },
    });
  }
}
