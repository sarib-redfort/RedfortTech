import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { join } from 'path';
import { existsSync } from 'fs';

/**
 * Wraps NestJS ConfigModule as a global module.
 * Loads environment variables from .env at the project root.
 * Because isGlobal: true, no other module needs to import this again.
 */
@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      envFilePath: existsSync(join(process.cwd(), '.env'))
        ? join(process.cwd(), '.env')
        : undefined,
      cache: true,
    }),
  ],
})
export class ConfigModule {}
