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
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { IndustriesService } from './industries.service.js';
import { CreateIndustriesPageDto } from './dto/create-industries-page.dto.js';
import { UpdateIndustriesPageDto } from './dto/update-industries-page.dto.js';
import { CreateIndustryDto } from './dto/create-industry.dto.js';
import { UpdateIndustryDto } from './dto/update-industry.dto.js';
import { QueryIndustryDto } from './dto/query-industry.dto.js';

@ApiTags('industries')
@Controller()
export class IndustriesController {
  constructor(private readonly service: IndustriesService) {}

  // ==========================================
  // PUBLIC ROUTES
  // ==========================================

  @Get('public/industries/page')
  async getPublicPage() {
    const data = await this.service.getPage();
    return {
      success: true,
      message: 'Industries page content fetched successfully.',
      data,
    };
  }

  @Get('public/industries')
  async getPublicCards() {
    const data = await this.service.findAllCardsPublic();
    return {
      success: true,
      message: 'Active industries fetched successfully.',
      data,
    };
  }

  // ==========================================
  // ADMIN PAGE ROUTES
  // ==========================================

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/industries/page')
  async getAdminPage() {
    const data = await this.service.getPage();
    return {
      success: true,
      message: 'Industries page content fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('admin/industries/page')
  async createPage(@Body() createPageDto: CreateIndustriesPageDto) {
    const data = await this.service.createPage(createPageDto);
    return {
      success: true,
      message: 'Industries page content created successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('admin/industries/page')
  async updatePage(@Body() updatePageDto: UpdateIndustriesPageDto) {
    const data = await this.service.updatePage(updatePageDto);
    return {
      success: true,
      message: 'Industries page content updated successfully.',
      data,
    };
  }

  // ==========================================
  // ADMIN CARD ROUTES (multipart/form-data)
  // ==========================================

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/industries')
  async getAdminCards(@Query() query: QueryIndustryDto) {
    const data = await this.service.findAllCardsAdmin(query);
    return {
      success: true,
      message: 'Industries fetched successfully for admin.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/industries/:id')
  async getAdminCard(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.findOneCard(id);
    return {
      success: true,
      message: 'Industry card fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('admin/industries')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async createCard(
    @Body() createDto: CreateIndustryDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const data = await this.service.createCard(createDto, file);
    return {
      success: true,
      message: 'Industry card created successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('admin/industries/:id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async updateCard(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateIndustryDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const data = await this.service.updateCard(id, updateDto, file);
    return {
      success: true,
      message: 'Industry card updated successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Delete('admin/industries/:id')
  async removeCard(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.removeCard(id);
    return {
      success: true,
      message: 'Industry card deleted successfully.',
      data,
    };
  }
}
