import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateAboutPageDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  aboutHeading?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  aboutDescription?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  missionHeading?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  missionDescription?: string;
}
