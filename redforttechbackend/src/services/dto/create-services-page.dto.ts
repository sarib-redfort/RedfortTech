import { IsString, IsNotEmpty } from 'class-validator';

export class CreateServicesPageDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;
}
