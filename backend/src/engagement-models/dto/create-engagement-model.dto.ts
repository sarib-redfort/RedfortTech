import {
  IsString,
  IsNotEmpty,
  IsArray,
  IsOptional,
  IsBoolean,
  IsInt,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateEngagementModelDto {
  @ApiProperty({ example: 'Fixed-Scope Delivery' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'TURNKEY' })
  @IsString()
  @IsNotEmpty()
  badge: string;

  @ApiProperty({
    example: 'End-to-end delivery against an agreed specification.',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 'Rapid execution with defined scope' })
  @IsString()
  @IsNotEmpty()
  bestFor: string;

  @ApiProperty({
    example: ['Production Deploy', 'SLA Warranty'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  deliverables: string[];

  @ApiProperty({ example: 'Fixed Price / Milestone' })
  @IsString()
  @IsNotEmpty()
  pricingStructure: string;

  @ApiProperty({ example: 'Contractually Guaranteed Delivery' })
  @IsString()
  @IsNotEmpty()
  keyBenefit: string;

  @ApiProperty({ example: '4-8 Engineers' })
  @IsString()
  @IsNotEmpty()
  idealTeamSize: string;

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
