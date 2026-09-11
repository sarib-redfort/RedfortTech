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
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { UsersService } from './users.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@ApiTags('users')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller()
export class UsersController {
  constructor(private readonly service: UsersService) {}

  @Get('admin/users')
  async findAll() {
    const data = await this.service.findAll();
    return {
      success: true,
      message: 'Users fetched successfully.',
      data,
    };
  }

  @Get('admin/users/:id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.findOne(id);
    return {
      success: true,
      message: 'User fetched successfully.',
      data,
    };
  }

  @Post('admin/users')
  async create(@Body() dto: CreateUserDto) {
    const data = await this.service.create(dto);
    return {
      success: true,
      message: 'User created successfully.',
      data,
    };
  }

  @Patch('admin/users/:id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
  ) {
    const data = await this.service.update(id, dto);
    return {
      success: true,
      message: 'User updated successfully.',
      data,
    };
  }

  @Delete('admin/users/:id')
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.service.remove(id);
    return {
      success: true,
      message: 'User deleted successfully.',
      data,
    };
  }
}
