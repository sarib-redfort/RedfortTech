import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { SettingsService } from './settings.service.js';
import { UpsertSiteSettingsDto } from './dto/upsert-site-settings.dto.js';
import { UpdateSiteSettingsDto } from './dto/update-site-settings.dto.js';

@ApiTags('settings')
@Controller()
export class SettingsController {
  constructor(private readonly service: SettingsService) {}

  // ==========================================
  // PUBLIC ROUTES
  // ==========================================

  @Get('public/settings')
  async getPublic() {
    const data = await this.service.getForPublic();
    return {
      success: true,
      message: 'Site settings fetched successfully.',
      data,
    };
  }

  // ==========================================
  // ADMIN ROUTES
  // ==========================================

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/settings')
  async getAdmin() {
    const data = await this.service.getForAdmin();
    return {
      success: true,
      message: 'Site settings fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('admin/settings')
  async create(@Body() dto: UpsertSiteSettingsDto) {
    const data = await this.service.create(dto);
    return {
      success: true,
      message: 'Site settings saved successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('admin/settings')
  async update(@Body() dto: UpdateSiteSettingsDto) {
    const data = await this.service.update(dto);
    return {
      success: true,
      message: 'Site settings updated successfully.',
      data,
    };
  }
}
