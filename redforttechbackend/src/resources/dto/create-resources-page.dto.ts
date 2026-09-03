import { IsString, IsNotEmpty } from 'class-validator';

export class CreateResourcesPageDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;
}
