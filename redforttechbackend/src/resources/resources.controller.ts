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
  UploadedFiles,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { ResourcesService } from './resources.service.js';
import { CreateResourcesPageDto } from './dto/create-resources-page.dto.js';
import { UpdateResourcesPageDto } from './dto/update-resources-page.dto.js';
import { CreateResourceDto } from './dto/create-resource.dto.js';
import { UpdateResourceDto } from './dto/update-resource.dto.js';
import { QueryResourceDto } from './dto/query-resource.dto.js';

@ApiTags('resources')
@Controller()
export class ResourcesController {
  constructor(private readonly service: ResourcesService) {}

  // ==========================================
  // PUBLIC ROUTES
  // ==========================================

  @Get('public/resources/page')
  async getPublicPage() {
    const data = await this.service.getPage();
    return {
      success: true,
      message: 'Resources page content fetched successfully.',
      data,
    };
  }

  @Get('public/resources')
  async getPublicCards() {
    const data = await this.service.findAllCardsPublic();
    return {
      success: true,
      message: 'Active resources fetched successfully.',
      data,
    };
  }

  // ==========================================
  // ADMIN PAGE ROUTES
  // ==========================================

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/resources/page')
  async getAdminPage() {
    const data = await this.service.getPage();
    return {
      success: true,
      message: 'Resources page content fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('admin/resources/page')
  async createPage(@Body() createPageDto: CreateResourcesPageDto) {
    const data = await this.service.createPage(createPageDto);
    return {
      success: true,
      message: 'Resources page content created successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('admin/resources/page')
  async updatePage(@Body() updatePageDto: UpdateResourcesPageDto) {
    const data = await this.service.updatePage(updatePageDto);
    return {
      success: true,
      message: 'Resources page content updated successfully.',
      data,
    };
  }

  // ==========================================
  // ADMIN CARD ROUTES (multipart/form-data)
  // ==========================================

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/resources')
  async getAdminCards(@Query() query: QueryResourceDto) {
    const data = await this.service.findAllCardsAdmin(query);
    return {
      success: true,
      message: 'Resources fetched successfully for admin.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/resources/:id')
  async getAdminCard(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.findOneCard(id);
    return {
      success: true,
      message: 'Resource card fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('admin/resources')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'authorProfileImage', maxCount: 1 },
      { name: 'featuredCoverImage', maxCount: 1 },
    ]),
  )
  async createCard(
    @Body() createDto: CreateResourceDto,
    @UploadedFiles()
    files: {
      authorProfileImage?: Express.Multer.File[];
      featuredCoverImage?: Express.Multer.File[];
    },
  ) {
    const data = await this.service.createCard(createDto, files);
    return {
      success: true,
      message: 'Resource card created successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('admin/resources/:id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'authorProfileImage', maxCount: 1 },
      { name: 'featuredCoverImage', maxCount: 1 },
    ]),
  )
  async updateCard(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateResourceDto,
    @UploadedFiles()
    files: {
      authorProfileImage?: Express.Multer.File[];
      featuredCoverImage?: Express.Multer.File[];
    },
  ) {
    const data = await this.service.updateCard(id, updateDto, files);
    return {
      success: true,
      message: 'Resource card updated successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Delete('admin/resources/:id')
  async removeCard(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.removeCard(id);
    return {
      success: true,
      message: 'Resource card deleted successfully.',
      data,
    };
  }
}
