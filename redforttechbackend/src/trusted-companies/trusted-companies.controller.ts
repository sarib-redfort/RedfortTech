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
import { TrustedCompaniesService } from './trusted-companies.service.js';
import { CreateTrustedCompanyDto } from './dto/create-trusted-company.dto.js';
import { UpdateTrustedCompanyDto } from './dto/update-trusted-company.dto.js';
import { QueryTrustedCompanyDto } from './dto/query-trusted-company.dto.js';

@ApiTags('trusted-companies')
@Controller()
export class TrustedCompaniesController {
  constructor(private readonly service: TrustedCompaniesService) {}

  @Get('public/trusted-companies')
  async getPublicCompanies() {
    const data = await this.service.findAllPublic();
    return {
      success: true,
      message: 'Active trusted companies fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/trusted-companies')
  async getAdminCompanies(@Query() query: QueryTrustedCompanyDto) {
    const data = await this.service.findAllAdmin(query);
    return {
      success: true,
      message: 'Trusted companies fetched successfully for admin.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('admin/trusted-companies/:id')
  async getAdminCompany(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.findOne(id);
    return {
      success: true,
      message: 'Trusted company fetched successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('admin/trusted-companies')
  async createCompany(@Body() createDto: CreateTrustedCompanyDto) {
    const data = await this.service.create(createDto);
    return {
      success: true,
      message: 'Trusted company created successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('admin/trusted-companies/:id')
  async updateCompany(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateTrustedCompanyDto,
  ) {
    const data = await this.service.update(id, updateDto);
    return {
      success: true,
      message: 'Trusted company updated successfully.',
      data,
    };
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Delete('admin/trusted-companies/:id')
  async removeCompany(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.remove(id);
    return {
      success: true,
      message: 'Trusted company deleted successfully.',
      data,
    };
  }
}
