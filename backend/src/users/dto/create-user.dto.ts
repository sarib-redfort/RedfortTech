import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsOptional,
  IsBoolean,
  IsEnum,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum UserRoleDto {
  SUPER_ADMIN = 'SUPER_ADMIN',
  CONTENT_EDITOR = 'CONTENT_EDITOR',
  VIEWER = 'VIEWER',
}

export class CreateUserDto {
  @ApiProperty({ example: 'Jane Doe' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'jane@redfort.tech' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'S7rong-Passw0rd', minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long.' })
  password: string;

  @ApiPropertyOptional({
    enum: UserRoleDto,
    default: UserRoleDto.CONTENT_EDITOR,
  })
  @IsOptional()
  @IsEnum(UserRoleDto)
  role?: UserRoleDto;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
