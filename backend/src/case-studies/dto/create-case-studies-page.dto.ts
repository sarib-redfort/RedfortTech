import { IsString, IsNotEmpty } from 'class-validator';

export class CreateCaseStudiesPageDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;
}
