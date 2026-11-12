import path from "node:path";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
import { seedDemoBooksIfEmpty } from "./seed";

/**
 * Database connection.
 * - DATABASE_URL set (Neon / any PostgreSQL, e.g. on Vercel): uses node-postgres.
 *   Migrations run with `npm run db:migrate` (automatically during the Vercel build).
 * - No DATABASE_URL (your PC): an embedded PostgreSQL (PGlite) stored in ./.data,
 *   migrated and filled with the demo catalogue automatically on first use.
 */
export type Db = NodePgDatabase<typeof schema>;

const MIGRATIONS = path.join(process.cwd(), "drizzle");
const globalForDb = globalThis as unknown as { __arijDb?: Promise<Db> };

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { Pool } = await import("pg");
    const { drizzle } = await import("drizzle-orm/node-postgres");
    const pool = new Pool({ connectionString: url, max: 5 });
    return drizzle(pool, { schema });
  }

  if (process.env.VERCEL) {
    throw new Error("DATABASE_URL manquant : ajoutez la chaîne de connexion Neon dans les variables d'environnement Vercel.");
  }

  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const dataDir = path.join(process.cwd(), ".data", "pglite");
  // PGlite does not create missing parent folders.
  const { mkdirSync } = await import("node:fs");
  mkdirSync(path.dirname(dataDir), { recursive: true });
  const client = new PGlite(dataDir);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: MIGRATIONS });
  // Same query API as node-postgres; the cast only unifies the TypeScript types.
  const typed = db as unknown as Db;
  await seedDemoBooksIfEmpty(typed);
  return typed;
}

/** Shared connection (kept across hot reloads in development). */
export function getDb(): Promise<Db> {
  if (!globalForDb.__arijDb) {
    globalForDb.__arijDb = connect().catch((err) => {
      globalForDb.__arijDb = undefined; // allow a retry on the next request
      throw err;
    });
  }
  return globalForDb.__arijDb;
}

export { MIGRATIONS };
