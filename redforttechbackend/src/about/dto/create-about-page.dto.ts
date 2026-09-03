import { IsString, IsNotEmpty } from 'class-validator';

export class CreateAboutPageDto {
  @IsString()
  @IsNotEmpty()
  aboutHeading!: string;

  @IsString()
  @IsNotEmpty()
  aboutDescription!: string;

  @IsString()
  @IsNotEmpty()
  missionHeading!: string;

  @IsString()
  @IsNotEmpty()
  missionDescription!: string;
}
