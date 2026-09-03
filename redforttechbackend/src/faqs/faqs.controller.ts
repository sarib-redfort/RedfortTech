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
import { FaqsService } from './faqs.service.js';
import { CreateFaqPageDto } from './dto/create-faq-page.dto.js';
import { UpdateFaqPageDto } from './dto/update-faq-page.dto.js';
import { CreateFaqDto } from './dto/create-faq.dto.js';
import { UpdateFaqDto } from './dto/update-faq.dto.js';
import { QueryFaqDto, PublicQueryFaqDto } from './dto/query-faq.dto.js';

@ApiTags('faqs')
@Controller()
export class FaqsController {
  constructor(private readonly service: FaqsService) {}

  // ==========================================
  // PUBLIC ROUTES
  // ==========================================

  @Get('public/faqs/page')
  async getPublicPage() {
    const data = await this.service.getPage();
    return {
      success: true,
      message: 'FAQ page content fetched successfully.',
      data,
    };
  }

  @Get('public/faqs')
  async getPublicCards(@Query() query: PublicQueryFaqDto) {
    const data = await this.service.findAllCardsPublic(query);
    return {
      success: true,
      message: 'Active FAQs fetched successfully.',
      data,
    };
  }

  // ==========================================
  // ADMIN PAGE ROUTES
  // ==========================================

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/faqs/page')
  async getAdminPage() {
    const data = await this.service.getPage();
    return {
      success: true,
      message: 'FAQ page content fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('admin/faqs/page')
  async createPage(@Body() createPageDto: CreateFaqPageDto) {
    const data = await this.service.createPage(createPageDto);
    return {
      success: true,
      message: 'FAQ page content created successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('admin/faqs/page')
  async updatePage(@Body() updatePageDto: UpdateFaqPageDto) {
    const data = await this.service.updatePage(updatePageDto);
    return {
      success: true,
      message: 'FAQ page content updated successfully.',
      data,
    };
  }

  // ==========================================
  // ADMIN CARD ROUTES
  // ==========================================

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/faqs')
  async getAdminCards(@Query() query: QueryFaqDto) {
    const data = await this.service.findAllCardsAdmin(query);
    return {
      success: true,
      message: 'FAQs fetched successfully for admin.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/faqs/:id')
  async getAdminCard(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.findOneCard(id);
    return {
      success: true,
      message: 'FAQ card fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('admin/faqs')
  async createCard(@Body() createDto: CreateFaqDto) {
    const data = await this.service.createCard(createDto);
    return {
      success: true,
      message: 'FAQ card created successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('admin/faqs/:id')
  async updateCard(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateFaqDto,
  ) {
    const data = await this.service.updateCard(id, updateDto);
    return {
      success: true,
      message: 'FAQ card updated successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Delete('admin/faqs/:id')
  async removeCard(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.removeCard(id);
    return {
      success: true,
      message: 'FAQ card deleted successfully.',
      data,
    };
  }
}
