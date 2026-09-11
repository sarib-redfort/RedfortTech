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
import { CaseStudiesService } from './case-studies.service.js';
import { CreateCaseStudyDto } from './dto/create-case-study.dto.js';
import { UpdateCaseStudyDto } from './dto/update-case-study.dto.js';
import { QueryCaseStudyDto } from './dto/query-case-study.dto.js';
import { CreateCaseStudiesPageDto } from './dto/create-case-studies-page.dto.js';
import { UpdateCaseStudiesPageDto } from './dto/update-case-studies-page.dto.js';

@ApiTags('case-studies')
@Controller()
export class CaseStudiesController {
  constructor(private readonly service: CaseStudiesService) {}

  // ==========================================
  // PUBLIC ROUTES
  // ==========================================

  @Get('public/case-studies/page')
  async getPublicPage() {
    const data = await this.service.getPage();
    return {
      success: true,
      message: 'Case studies page content fetched successfully.',
      data,
    };
  }

  @Get('public/case-studies')
  async getPublicCaseStudies() {
    const data = await this.service.findAllPublic();
    return {
      success: true,
      message: 'Active case studies fetched successfully.',
      data,
    };
  }

  // ==========================================
  // ADMIN PAGE ROUTES
  // ==========================================

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/case-studies/page')
  async getAdminPage() {
    const data = await this.service.getPage();
    return {
      success: true,
      message: 'Case studies page content fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('admin/case-studies/page')
  async createPage(@Body() createPageDto: CreateCaseStudiesPageDto) {
    const data = await this.service.createPage(createPageDto);
    return {
      success: true,
      message: 'Case studies page content created successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('admin/case-studies/page')
  async updatePage(@Body() updatePageDto: UpdateCaseStudiesPageDto) {
    const data = await this.service.updatePage(updatePageDto);
    return {
      success: true,
      message: 'Case studies page content updated successfully.',
      data,
    };
  }

  // ==========================================
  // ADMIN CARD ROUTES
  // ==========================================

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/case-studies')
  async getAdminCaseStudies(@Query() query: QueryCaseStudyDto) {
    const data = await this.service.findAllAdmin(query);
    return {
      success: true,
      message: 'Case studies fetched successfully for admin.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/case-studies/:id')
  async getAdminCaseStudy(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.findOne(id);
    return {
      success: true,
      message: 'Case study fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('admin/case-studies')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async createCaseStudy(
    @Body() createDto: CreateCaseStudyDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const data = await this.service.create(createDto, file);
    return {
      success: true,
      message: 'Case study created successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('admin/case-studies/:id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async updateCaseStudy(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateCaseStudyDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const data = await this.service.update(id, updateDto, file);
    return {
      success: true,
      message: 'Case study updated successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Delete('admin/case-studies/:id')
  async removeCaseStudy(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.remove(id);
    return {
      success: true,
      message: 'Case study deleted successfully.',
      data,
    };
  }
}
