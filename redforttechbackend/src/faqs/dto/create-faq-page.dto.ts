import { IsString, IsNotEmpty } from 'class-validator';

export class CreateFaqPageDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;
}
