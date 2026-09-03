import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateIndustriesPageDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  title?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  description?: string;
}
