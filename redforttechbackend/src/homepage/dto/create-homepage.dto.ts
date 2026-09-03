import { IsString, IsNotEmpty, IsInt, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateHomepageDto {
  @IsString()
  @IsNotEmpty()
  heroHeading: string;

  @IsString()
  @IsNotEmpty()
  heroDescription: string;

  @IsString()
  @IsNotEmpty()
  trustedHeading: string;

  @IsString()
  @IsNotEmpty()
  trustedDescription: string;

  @IsString()
  @IsNotEmpty()
  aboutHeading: string;

  @IsString()
  @IsNotEmpty()
  aboutDescription: string;

  @IsString()
  @IsNotEmpty()
  servicesHeading: string;

  @IsString()
  @IsNotEmpty()
  servicesDescription: string;

  @IsString()
  @IsNotEmpty()
  whyChooseHeading: string;

  @IsString()
  @IsNotEmpty()
  whyChooseDescription: string;

  @IsInt()
  @Type(() => Number)
  globalClients: number;

  @IsInt()
  @Type(() => Number)
  activeCountries: number;

  @IsInt()
  @Type(() => Number)
  engineersCount: number;

  @IsNumber()
  @Type(() => Number)
  uptimeSla: number;

  @IsString()
  @IsNotEmpty()
  engagementHeading: string;

  @IsString()
  @IsNotEmpty()
  engagementDescription: string;

  @IsString()
  @IsNotEmpty()
  industriesHeading: string;

  @IsString()
  @IsNotEmpty()
  industriesDescription: string;

  @IsString()
  @IsNotEmpty()
  caseStudiesHeading: string;

  @IsString()
  @IsNotEmpty()
  caseStudiesDescription: string;

  @IsString()
  @IsNotEmpty()
  testimonialsHeading: string;

  @IsString()
  @IsNotEmpty()
  testimonialsDescription: string;

  @IsString()
  @IsNotEmpty()
  blogsHeading: string;

  @IsString()
  @IsNotEmpty()
  blogsDescription: string;

  @IsString()
  @IsNotEmpty()
  faqHeading: string;

  @IsString()
  @IsNotEmpty()
  faqDescription: string;

  @IsString()
  @IsNotEmpty()
  contactHeading: string;

  @IsString()
  @IsNotEmpty()
  contactDescription: string;
}
