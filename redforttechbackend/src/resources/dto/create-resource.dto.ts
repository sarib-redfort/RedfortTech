import {
  IsString,
  IsNotEmpty,
  IsArray,
  IsOptional,
  IsBoolean,
  IsInt,
  Min,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateResourceDto {
  @IsString()
  @IsNotEmpty()
  resourceTitle!: string;

  @IsArray()
  @IsString({ each: true })
  categories!: string[];

  @IsString()
  @IsNotEmpty()
  authorName!: string;

  @IsString()
  @IsNotEmpty()
  authorDesignation!: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  authorProfileImage?: string;

  @IsDateString()
  publishDate!: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  featuredCoverImage?: string;

  @IsString()
  @IsNotEmpty()
  content!: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  displayOrder?: number;
}
