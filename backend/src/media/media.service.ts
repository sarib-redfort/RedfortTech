import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { CreateMediaAssetDto } from './dto/create-media-asset.dto.js';
import { UpdateMediaAssetDto } from './dto/update-media-asset.dto.js';
import { QueryMediaAssetDto } from './dto/query-media-asset.dto.js';

/**
 * Media library — a catalogue of uploaded assets so editors can reuse an image
 * instead of uploading it again for every record.
 */
@Injectable()
export class MediaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  /** Upload a file to Cloudinary and record it in the library. */
  async upload(file: Express.Multer.File, name?: string) {
    if (!file) {
      throw new BadRequestException('A file is required.');
    }

    const upload = await this.cloudinaryService.uploadFile(
      file,
      'media-library',
    );

    return this.prisma.mediaAsset.create({
      data: {
        name: name?.trim() || file.originalname || 'Untitled',
        url: upload.secure_url,
        publicId: upload.public_id,
        resourceType: upload.resource_type ?? 'image',
        format: upload.format ?? '',
        bytes: upload.bytes ?? 0,
        width: upload.width ?? 0,
        height: upload.height ?? 0,
      },
    });
  }

  /** Register an asset that is already hosted elsewhere. */
  async createFromUrl(dto: CreateMediaAssetDto) {
    return this.prisma.mediaAsset.create({
      data: {
        name: dto.name,
        url: dto.url,
        resourceType: dto.resourceType ?? 'image',
      },
    });
  }

  async findOne(id: string) {
    const asset = await this.prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) {
      throw new NotFoundException(`Media asset with ID ${id} not found`);
    }
    return asset;
  }

  async update(id: string, dto: UpdateMediaAssetDto) {
    await this.findOne(id);
    return this.prisma.mediaAsset.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    const asset = await this.findOne(id);
    // Records referencing this URL keep working; only the library entry goes.
    return this.prisma.mediaAsset.delete({ where: { id: asset.id } });
  }

  async findAll(query: QueryMediaAssetDto) {
    const {
      page = 1,
      limit = 50,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }

    const [items, total] = await Promise.all([
      this.prisma.mediaAsset.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      this.prisma.mediaAsset.count({ where }),
    ]);

    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }
}
