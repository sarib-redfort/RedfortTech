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
import { WhyChooseUsService } from './why-choose-us.service.js';
import { CreateWhyChooseUsCardDto } from './dto/create-why-choose-us-card.dto.js';
import { UpdateWhyChooseUsCardDto } from './dto/update-why-choose-us-card.dto.js';
import { QueryWhyChooseUsCardDto } from './dto/query-why-choose-us-card.dto.js';

@ApiTags('why-choose-us')
@Controller()
export class WhyChooseUsController {
  constructor(private readonly service: WhyChooseUsService) {}

  // ==========================================
  // PUBLIC ROUTES
  // ==========================================

  @Get('public/why-choose-us')
  async getPublicCards() {
    const data = await this.service.findAllCardsPublic();
    return {
      success: true,
      message: 'Active why choose us cards fetched successfully.',
      data,
    };
  }

  // ==========================================
  // ADMIN ROUTES
  // ==========================================

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/why-choose-us')
  async getAdminCards(@Query() query: QueryWhyChooseUsCardDto) {
    const data = await this.service.findAllCardsAdmin(query);
    return {
      success: true,
      message: 'Why choose us cards fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/why-choose-us/:id')
  async getAdminCard(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.findOneCard(id);
    return {
      success: true,
      message: 'Why choose us card fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('admin/why-choose-us')
  async createCard(@Body() createDto: CreateWhyChooseUsCardDto) {
    const data = await this.service.createCard(createDto);
    return {
      success: true,
      message: 'Why choose us card created successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('admin/why-choose-us/:id')
  async updateCard(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateWhyChooseUsCardDto,
  ) {
    const data = await this.service.updateCard(id, updateDto);
    return {
      success: true,
      message: 'Why choose us card updated successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Delete('admin/why-choose-us/:id')
  async removeCard(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.removeCard(id);
    return {
      success: true,
      message: 'Why choose us card deleted successfully.',
      data,
    };
  }
}
