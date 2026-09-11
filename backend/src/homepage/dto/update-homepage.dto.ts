import { PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateHomepageDto } from './create-homepage.dto.js';

export class UpdateHomepageDto extends PartialType(CreateHomepageDto) {
  /**
   * Clears the hero image. Uploading a file replaces it; without these fields
   * an admin can only swap an image, never remove one, so a section is stuck
   * with whatever was uploaded first. Ignored when a file is sent in the same
   * request.
   */
  @IsOptional()
  @IsString()
  heroImage?: string;

  /** Clears the about-block image. See {@link heroImage}. */
  @IsOptional()
  @IsString()
  aboutImage?: string;
}
