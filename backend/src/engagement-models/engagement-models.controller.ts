import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { EngagementModelsService } from './engagement-models.service.js';
import { CreateEngagementModelDto } from './dto/create-engagement-model.dto.js';
import { UpdateEngagementModelDto } from './dto/update-engagement-model.dto.js';
import { QueryEngagementModelDto } from './dto/query-engagement-model.dto.js';

@ApiTags('engagement-models')
@Controller()
export class EngagementModelsController {
  constructor(private readonly service: EngagementModelsService) {}

  // ==========================================
  // PUBLIC ROUTES
  // ==========================================

  @Get('public/engagement-models')
  async getPublicCards() {
    const data = await this.service.findAllCardsPublic();
    return {
      success: true,
      message: 'Active engagement models fetched successfully.',
      data,
    };
  }

  // ==========================================
  // ADMIN ROUTES
  // ==========================================

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/engagement-models')
  async getAdminCards(@Query() query: QueryEngagementModelDto) {
    const data = await this.service.findAllCardsAdmin(query);
    return {
      success: true,
      message: 'Engagement models fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/engagement-models/:id')
  async getAdminCard(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.findOneCard(id);
    return {
      success: true,
      message: 'Engagement model fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('admin/engagement-models')
  async createCard(@Body() createDto: CreateEngagementModelDto) {
    const data = await this.service.createCard(createDto);
    return {
      success: true,
      message: 'Engagement model created successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('admin/engagement-models/:id')
  async updateCard(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateEngagementModelDto,
  ) {
    const data = await this.service.updateCard(id, updateDto);
    return {
      success: true,
      message: 'Engagement model updated successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Delete('admin/engagement-models/:id')
  async removeCard(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.removeCard(id);
    return {
      success: true,
      message: 'Engagement model deleted successfully.',
      data,
    };
  }
}
