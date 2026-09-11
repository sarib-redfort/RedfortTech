import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateCaseStudiesPageDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  title?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  description?: string;
}
