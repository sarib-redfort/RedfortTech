import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTrustedCompanyDto } from './dto/create-trusted-company.dto.js';
import { UpdateTrustedCompanyDto } from './dto/update-trusted-company.dto.js';
import { QueryTrustedCompanyDto } from './dto/query-trusted-company.dto.js';

@Injectable()
export class TrustedCompaniesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createDto: CreateTrustedCompanyDto) {
    return this.prisma.trustedCompany.create({
      data: createDto,
    });
  }

  async update(id: string, updateDto: UpdateTrustedCompanyDto) {
    await this.findOne(id);
    return this.prisma.trustedCompany.update({
      where: { id },
      data: updateDto,
    });
  }

  async findOne(id: string) {
    const company = await this.prisma.trustedCompany.findUnique({
      where: { id },
    });
    if (!company) {
      throw new NotFoundException(`Trusted Company with ID ${id} not found`);
    }
    return company;
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.trustedCompany.delete({
      where: { id },
    });
  }

  async findAllAdmin(query: QueryTrustedCompanyDto) {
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

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    if (search) {
      where.OR = [
        { companyName: { contains: search, mode: 'insensitive' } },
        { industrySector: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.trustedCompany.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      this.prisma.trustedCompany.count({ where }),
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
    return this.prisma.trustedCompany.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
      select: {
        id: true,
        companyName: true,
        industrySector: true,
        displayOrder: true,
        isActive: true,
      },
    });
  }
}
