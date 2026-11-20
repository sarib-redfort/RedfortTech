import { IsString, IsNotEmpty, IsOptional, IsUrl } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Registers an already-hosted asset by URL. File uploads use the multipart
 * endpoint instead, which fills these fields in from the Cloudinary response.
 */
export class CreateMediaAssetDto {
  @ApiProperty({ example: 'Hero banner' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'https://res.cloudinary.com/demo/image/upload/v1/sample.jpg',
  })
  @IsUrl()
  @IsNotEmpty()
  url: string;

  @ApiPropertyOptional({ example: 'image' })
  @IsOptional()
  @IsString()
  resourceType?: string;
}
