import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

/**
 * PrismaService wraps the Prisma client and manages its lifecycle.
 *
 * The pg.Pool handles connection pooling; Prisma uses it via the driver adapter.
 * Marked @Global() in PrismaModule so it can be injected anywhere without
 * re-importing PrismaModule in every feature module.
 */
@Injectable()
export class PrismaService
  extends PrismaClient<{ adapter: PrismaPg }>
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  private readonly pool: pg.Pool;

  constructor() {
    const pool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
    });
    const adapter = new PrismaPg(pool);
    super({ adapter });

    // Keep a reference to close the pool on shutdown
    this.pool = pool;
  }

  async onModuleInit(): Promise<void> {
    try {
      await this.$connect();
      this.logger.log('✅ Database connection established');
    } catch (error) {
      this.logger.error('❌ Failed to connect to database', error);
      throw error;
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
    await this.pool.end();
    this.logger.log('🔌 Database connection closed');
  }
}
