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
import { MediaService } from './media.service.js';
import { CreateMediaAssetDto } from './dto/create-media-asset.dto.js';
import { UpdateMediaAssetDto } from './dto/update-media-asset.dto.js';
import { QueryMediaAssetDto } from './dto/query-media-asset.dto.js';

@ApiTags('media')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller()
export class MediaController {
  constructor(private readonly service: MediaService) {}

  @Get('admin/media')
  async findAll(@Query() query: QueryMediaAssetDto) {
    const data = await this.service.findAll(query);
    return {
      success: true,
      message: 'Media assets fetched successfully.',
      data,
    };
  }

  @Get('admin/media/:id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.findOne(id);
    return {
      success: true,
      message: 'Media asset fetched successfully.',
      data,
    };
  }

  @Post('admin/media/upload')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body('name') name?: string,
  ) {
    const data = await this.service.upload(file, name);
    return {
      success: true,
      message: 'Media asset uploaded successfully.',
      data,
    };
  }

  @Post('admin/media')
  async createFromUrl(@Body() dto: CreateMediaAssetDto) {
    const data = await this.service.createFromUrl(dto);
    return {
      success: true,
      message: 'Media asset added successfully.',
      data,
    };
  }

  @Patch('admin/media/:id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateMediaAssetDto,
  ) {
    const data = await this.service.update(id, dto);
    return {
      success: true,
      message: 'Media asset updated successfully.',
      data,
    };
  }

  @Delete('admin/media/:id')
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.remove(id);
    return {
      success: true,
      message: 'Media asset deleted successfully.',
      data,
    };
  }
}
