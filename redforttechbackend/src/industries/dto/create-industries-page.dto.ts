import { IsString, IsNotEmpty } from 'class-validator';

export class CreateIndustriesPageDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;
}
