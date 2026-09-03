import { PartialType } from '@nestjs/swagger';
import { CreateHomepageDto } from './create-homepage.dto.js';

export class UpdateHomepageDto extends PartialType(CreateHomepageDto) {}
