import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { HomepageService } from './homepage.service.js';
import { CreateHomepageDto } from './dto/create-homepage.dto.js';
import { UpdateHomepageDto } from './dto/update-homepage.dto.js';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';

@ApiTags('homepage')
@Controller()
export class HomepageController {
  constructor(private readonly homepageService: HomepageService) {}

  @Get('public/homepage')
  async getPublicHomepage() {
    return this.homepageService.getHomepage();
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/homepage')
  async getAdminHomepage() {
    return this.homepageService.getHomepage();
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('admin/homepage')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'heroImage', maxCount: 1 },
      { name: 'aboutImage', maxCount: 1 },
    ]),
  )
  async createHomepage(
    @Body() createHomepageDto: CreateHomepageDto,
    @UploadedFiles()
    files: {
      heroImage?: Express.Multer.File[];
      aboutImage?: Express.Multer.File[];
    },
  ) {
    return this.homepageService.create(createHomepageDto, files);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('admin/homepage')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'heroImage', maxCount: 1 },
      { name: 'aboutImage', maxCount: 1 },
    ]),
  )
  async updateHomepage(
    @Body() updateHomepageDto: UpdateHomepageDto,
    @UploadedFiles()
    files: {
      heroImage?: Express.Multer.File[];
      aboutImage?: Express.Multer.File[];
    },
  ) {
    return this.homepageService.update(updateHomepageDto, files);
  }
}
