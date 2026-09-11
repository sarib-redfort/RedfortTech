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
import { ServicesService } from './services.service.js';
import { CreateServicesPageDto } from './dto/create-services-page.dto.js';
import { UpdateServicesPageDto } from './dto/update-services-page.dto.js';
import { CreateServiceDto } from './dto/create-service.dto.js';
import { UpdateServiceDto } from './dto/update-service.dto.js';
import { QueryServiceDto } from './dto/query-service.dto.js';

@ApiTags('services')
@Controller()
export class ServicesController {
  constructor(private readonly service: ServicesService) {}

  // ==========================================
  // PUBLIC ROUTES
  // ==========================================

  @Get('public/services/page')
  async getPublicPage() {
    const data = await this.service.getPage();
    return {
      success: true,
      message: 'Services page content fetched successfully.',
      data,
    };
  }

  @Get('public/services')
  async getPublicCards() {
    const data = await this.service.findAllCardsPublic();
    return {
      success: true,
      message: 'Active services fetched successfully.',
      data,
    };
  }

  // ==========================================
  // ADMIN PAGE ROUTES
  // ==========================================

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/services/page')
  async getAdminPage() {
    const data = await this.service.getPage();
    return {
      success: true,
      message: 'Services page content fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('admin/services/page')
  async createPage(@Body() createPageDto: CreateServicesPageDto) {
    const data = await this.service.createPage(createPageDto);
    return {
      success: true,
      message: 'Services page content created successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('admin/services/page')
  async updatePage(@Body() updatePageDto: UpdateServicesPageDto) {
    const data = await this.service.updatePage(updatePageDto);
    return {
      success: true,
      message: 'Services page content updated successfully.',
      data,
    };
  }

  // ==========================================
  // ADMIN CARD ROUTES (multipart/form-data)
  // ==========================================

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/services')
  async getAdminCards(@Query() query: QueryServiceDto) {
    const data = await this.service.findAllCardsAdmin(query);
    return {
      success: true,
      message: 'Services fetched successfully for admin.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/services/:id')
  async getAdminCard(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.findOneCard(id);
    return {
      success: true,
      message: 'Service card fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('admin/services')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async createCard(
    @Body() createDto: CreateServiceDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const data = await this.service.createCard(createDto, file);
    return {
      success: true,
      message: 'Service card created successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('admin/services/:id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async updateCard(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateServiceDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const data = await this.service.updateCard(id, updateDto, file);
    return {
      success: true,
      message: 'Service card updated successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Delete('admin/services/:id')
  async removeCard(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.removeCard(id);
    return {
      success: true,
      message: 'Service card deleted successfully.',
      data,
    };
  }
}
