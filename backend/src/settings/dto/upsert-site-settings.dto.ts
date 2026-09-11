import { IsString, IsNotEmpty, IsOptional, IsEmail } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpsertSiteSettingsDto {
  @ApiProperty({ example: 'RedFort.Tech' })
  @IsString()
  @IsNotEmpty()
  companyName: string;

  @ApiProperty({ example: 'contact@redfort.tech' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: '+971 (4) 312-8900' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: 'Business Bay, Dubai, UAE' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  logo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  favicon?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  linkedinUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  twitterUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  githubUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  seoTitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  seoDescription?: string;
}
