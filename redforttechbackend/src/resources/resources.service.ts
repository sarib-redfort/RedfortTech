import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { CreateResourcesPageDto } from './dto/create-resources-page.dto.js';
import { UpdateResourcesPageDto } from './dto/update-resources-page.dto.js';
import { CreateResourceDto } from './dto/create-resource.dto.js';
import { UpdateResourceDto } from './dto/update-resource.dto.js';
import { QueryResourceDto } from './dto/query-resource.dto.js';

@Injectable()
export class ResourcesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  // ==========================================
  // RESOURCES PAGE (SINGLE RECORD)
  // ==========================================

  async getPageFirst() {
    return this.prisma.resourcesPage.findFirst();
  }

  async getPage() {
    const page = await this.getPageFirst();
    if (!page) {
      throw new NotFoundException('Resources Page content not found');
    }
    return page;
  }

  async createPage(dto: CreateResourcesPageDto) {
    const existing = await this.getPageFirst();
    if (existing) {
      throw new BadRequestException(
        'Resources Page already exists. Use PATCH to update.',
      );
    }
    return this.prisma.resourcesPage.create({
      data: dto,
    });
  }

  async updatePage(dto: UpdateResourcesPageDto) {
    const existing = await this.getPage();
    return this.prisma.resourcesPage.update({
      where: { id: existing.id },
      data: dto,
    });
  }

  // ==========================================
  // RESOURCES CARDS (REPEATABLE CRUD)
  // ==========================================

  async createCard(
    dto: CreateResourceDto,
    files?: {
      authorProfileImage?: Express.Multer.File[];
      featuredCoverImage?: Express.Multer.File[];
    },
  ) {
    const authorProfileImageFile = files?.authorProfileImage?.[0];
    const featuredCoverImageFile = files?.featuredCoverImage?.[0];

    if (!authorProfileImageFile) {
      throw new BadRequestException('authorProfileImage is required');
    }
    if (!featuredCoverImageFile) {
      throw new BadRequestException('featuredCoverImage is required');
    }

    const authorProfileUpload = await this.cloudinaryService.uploadFile(
      authorProfileImageFile,
      'resources',
    );
    const featuredCoverUpload = await this.cloudinaryService.uploadFile(
      featuredCoverImageFile,
      'resources',
    );

    return this.prisma.resource.create({
      data: {
        ...dto,
        authorProfileImage: authorProfileUpload.secure_url,
        featuredCoverImage: featuredCoverUpload.secure_url,
        publishDate: new Date(dto.publishDate),
      },
    });
  }

  async updateCard(
    id: string,
    dto: UpdateResourceDto,
    files?: {
      authorProfileImage?: Express.Multer.File[];
      featuredCoverImage?: Express.Multer.File[];
    },
  ) {
    await this.findOneCard(id);
    const updateData: Prisma.ResourceUpdateInput = { ...dto };

    const authorProfileImageFile = files?.authorProfileImage?.[0];
    if (authorProfileImageFile) {
      const upload = await this.cloudinaryService.uploadFile(
        authorProfileImageFile,
        'resources',
      );
      updateData.authorProfileImage = upload.secure_url;
    }

    const featuredCoverImageFile = files?.featuredCoverImage?.[0];
    if (featuredCoverImageFile) {
      const upload = await this.cloudinaryService.uploadFile(
        featuredCoverImageFile,
        'resources',
      );
      updateData.featuredCoverImage = upload.secure_url;
    }

    if (dto.publishDate) {
      updateData.publishDate = new Date(dto.publishDate);
    }

    return this.prisma.resource.update({
      where: { id },
      data: updateData,
    });
  }

  async findOneCard(id: string) {
    const card = await this.prisma.resource.findUnique({
      where: { id },
    });
    if (!card) {
      throw new NotFoundException(`Resource Card with ID ${id} not found`);
    }
    return card;
  }

  async removeCard(id: string) {
    await this.findOneCard(id);
    return this.prisma.resource.delete({
      where: { id },
    });
  }

  async findAllCardsAdmin(query: QueryResourceDto) {
    const {
      page = 1,
      limit = 10,
      search,
      isActive,
      sortBy = 'publishDate',
      sortOrder = 'desc',
    } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.ResourceWhereInput = {};

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    if (search) {
      where.OR = [
        { resourceTitle: { contains: search, mode: 'insensitive' } },
        { authorName: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.resource.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      this.prisma.resource.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
  }

  async findAllCardsPublic() {
    return this.prisma.resource.findMany({
      where: { isActive: true },
      orderBy: { publishDate: 'desc' },
      select: {
        id: true,
        resourceTitle: true,
        categories: true,
        authorName: true,
        authorDesignation: true,
        authorProfileImage: true,
        publishDate: true,
        featuredCoverImage: true,
        content: true,
        displayOrder: true,
        isActive: true,
      },
    });
  }
}
