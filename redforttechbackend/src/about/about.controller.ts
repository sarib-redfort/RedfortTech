import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseUUIDPipe,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { AboutService } from './about.service.js';
import { CreateAboutPageDto } from './dto/create-about-page.dto.js';
import { UpdateAboutPageDto } from './dto/update-about-page.dto.js';
import { CreateAboutCardDto } from './dto/create-about-card.dto.js';
import { UpdateAboutCardDto } from './dto/update-about-card.dto.js';

@ApiTags('about')
@Controller()
export class AboutController {
  constructor(private readonly service: AboutService) {}

  // ==========================================
  // PUBLIC ROUTES
  // ==========================================

  @Get('public/about-page')
  async getPublicAboutPage() {
    const data: any = await this.service.getAboutPage();
    return {
      success: true,
      message: 'About page content fetched successfully.',
      data,
    };
  }

  @Get('public/about-cards')
  async getPublicAboutCards() {
    const data: any = await this.service.findAllAboutCards();
    return {
      success: true,
      message: 'About cards fetched successfully.',
      data,
    };
  }
  // ==========================================
  // ADMIN ABOUT PAGE ROUTES
  // ==========================================
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/about-page')
  async getAdminAboutPage() {
    const data: any = await this.service.getAboutPage();
    return {
      success: true,
      message: 'About page content fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('admin/about-page')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async createAboutPage(
    @Body() createDto: CreateAboutPageDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const data: any = await this.service.createAboutPage(createDto, file);
    return {
      success: true,
      message: 'About page content created successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('admin/about-page')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async updateAboutPage(
    @Body() updateDto: UpdateAboutPageDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const data: any = await this.service.updateAboutPage(updateDto, file);
    return {
      success: true,
      message: 'About page content updated successfully.',
      data,
    };
  }

  // ==========================================
  // ADMIN ABOUT CARD ROUTES
  // ==========================================

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/about-cards')
  async getAdminAboutCards() {
    const data: any = await this.service.findAllAboutCards();
    return {
      success: true,
      message: 'About cards fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('admin/about-cards')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async createAboutCard(
    @Body() createDto: CreateAboutCardDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const data: any = await this.service.createAboutCard(createDto, file);
    return {
      success: true,
      message: 'About card created successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('admin/about-cards/:id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async updateAboutCard(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateAboutCardDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const data: any = await this.service.updateAboutCard(id, updateDto, file);
    return {
      success: true,
      message: 'About card updated successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Delete('admin/about-cards/:id')
  async removeAboutCard(@Param('id', ParseUUIDPipe) id: string) {
    const data: any = await this.service.removeAboutCard(id);
    return {
      success: true,
      message: 'About card deleted successfully.',
      data,
    };
  }
}
