/**
 * Applies the SQL migrations in ./drizzle to the database in DATABASE_URL.
 * Run: npm run db:migrate   (also runs automatically on Vercel through "vercel-build")
 */
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { MIGRATIONS } from "../db";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.log("Pas de DATABASE_URL : la base locale (PGlite) est migrée automatiquement au démarrage. Rien à faire.");
    return;
  }
  const pool = new Pool({ connectionString: url, max: 1 });
  await migrate(drizzle(pool), { migrationsFolder: MIGRATIONS });
  await pool.end();
  console.log("Migrations appliquées.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
