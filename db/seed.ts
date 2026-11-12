import { sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
import { DEMO_BOOKS } from "@/lib/demo-books";

const STOCK_FOR = { in_stock: 25, low_stock: 3, out_of_stock: 0 } as const;

/** Inserts the demo catalogue when the books table is empty. Returns how many books were added. */
export async function seedDemoBooksIfEmpty(db: NodePgDatabase<typeof schema>): Promise<number> {
  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(schema.books);
  if (count > 0) return 0;

  await db.insert(schema.books).values(
    DEMO_BOOKS.map((b) => ({
      id: b.id,
      slug: b.slug,
      title: b.title,
      author: b.author,
      publisher: b.publisher,
      level: b.level,
      yearId: b.yearId,
      sectionIds: b.sectionIds ?? [],
      subject: b.subject,
      edition: b.edition,
      language: b.language,
      priceMillimes: Math.round(b.price * 1000),
      stock: STOCK_FOR[b.availability],
      coverImage: b.coverImage,
      description: b.description,
      bestSeller: !!b.bestSeller,
      createdAt: new Date(b.addedAt),
      updatedAt: new Date(b.addedAt),
    })),
  );
  return DEMO_BOOKS.length;
}
