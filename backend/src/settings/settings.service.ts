import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpsertSiteSettingsDto } from './dto/upsert-site-settings.dto.js';
import { UpdateSiteSettingsDto } from './dto/update-site-settings.dto.js';

/**
 * Global site settings — a single row holding company contact details, social
 * links and SEO defaults. The public site reads this on every page, so the
 * getter returns an empty-but-valid shape rather than throwing when unset.
 */
@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  private async findFirst() {
    return this.prisma.siteSetting.findFirst();
  }

  /** Admin read — explicit 404 so the editor can tell "unset" from "empty". */
  async getForAdmin() {
    const settings = await this.findFirst();
    if (!settings) {
      throw new NotFoundException(
        'Site settings have not been created yet. Use POST to create them.',
      );
    }
    return settings;
  }

  /** Public read — never throws, so a missing row cannot break the site. */
  async getForPublic() {
    return this.findFirst();
  }

  async create(dto: UpsertSiteSettingsDto) {
    const existing = await this.findFirst();
    // Settings are a singleton: creating when a row exists updates it instead
    // of leaving a second unreachable row behind.
    if (existing) {
      return this.prisma.siteSetting.update({
        where: { id: existing.id },
        data: dto,
      });
    }
    return this.prisma.siteSetting.create({ data: dto });
  }

  async update(dto: UpdateSiteSettingsDto) {
    const existing = await this.getForAdmin();
    return this.prisma.siteSetting.update({
      where: { id: existing.id },
      data: dto,
    });
  }
}
