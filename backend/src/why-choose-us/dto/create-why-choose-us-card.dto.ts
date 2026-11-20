import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsInt,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateWhyChooseUsCardDto {
  @ApiProperty({ example: 'Lock', description: 'Lucide icon name' })
  @IsString()
  @IsNotEmpty()
  icon: string;

  @ApiProperty({ example: 'Zero-Trust Security' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Every workload is verified before it is trusted.' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  displayOrder?: number;
}
