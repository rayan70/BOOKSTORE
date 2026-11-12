/**
 * Fills an empty database with the demo catalogue.
 * Run once on Neon after the first deploy: npm run db:seed
 * (Locally the demo catalogue is added automatically. Stop `npm run dev` before running this
 * script without DATABASE_URL: the embedded database can only be opened by one program at a time.)
 */
import { getDb } from "../db";
import { seedDemoBooksIfEmpty } from "../db/seed";

async function main() {
  const db = await getDb();
  const added = await seedDemoBooksIfEmpty(db);
  console.log(added ? `${added} livres de démonstration ajoutés.` : "La table des livres n'est pas vide : rien ajouté.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
