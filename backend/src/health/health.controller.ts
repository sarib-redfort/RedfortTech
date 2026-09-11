import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

/**
 * Liveness check for the hosting platform.
 *
 * Render polls this before routing traffic to a new deploy, and keeps the
 * previous instance serving until it answers. It deliberately does not touch
 * the database: Neon suspends idle compute, and a check that waited on the
 * database to wake would fail deploys for a reason unrelated to the release.
 */
@ApiTags('health')
@Controller('health')
export class HealthController {
  @Get()
  check() {
    return { status: 'ok' };
  }
}
