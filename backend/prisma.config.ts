import "dotenv/config";
import { defineConfig } from "prisma/config";

/**
 * Configuration for the Prisma CLI (migrate, generate, studio).
 *
 * The running application is not affected by this file — it builds its own
 * connection in PrismaService from DATABASE_URL.
 *
 * Migrations need a *direct* connection. `prisma migrate` takes a session-level
 * advisory lock so two deploys cannot migrate at once, and a transaction-mode
 * pooler (Neon's `-pooler` host, PgBouncer) returns the connection to the pool
 * between statements, so that lock is never held and the migration fails with
 * P1002 after ten seconds. Set DIRECT_DATABASE_URL to the same connection
 * string without `-pooler` in the host. It falls back to DATABASE_URL, which is
 * fine for a local database that is not behind a pooler.
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DIRECT_DATABASE_URL"] || process.env["DATABASE_URL"],
  },
});
