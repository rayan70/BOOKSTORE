import { desc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { getDb } from "@/db";
import { books, type BookRow } from "@/db/schema";
import type { LevelId } from "@/lib/curriculum";
import { availabilityOf, type Book, type BookLanguage } from "@/lib/types";

/** Cache tag of the public catalogue: call revalidateTag/updateTag("books") after any change. */
export const BOOKS_TAG = "books";

export function rowToBook(r: BookRow): Book {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    author: r.author,
    publisher: r.publisher,
    level: r.level as LevelId,
    yearId: r.yearId,
    sectionIds: r.sectionIds.length ? r.sectionIds : undefined,
    subject: r.subject,
    edition: r.edition,
    language: r.language as BookLanguage,
    price: r.priceMillimes / 1000,
    availability: availabilityOf(r.stock),
    coverImage: r.coverImage,
    description: r.description,
    bestSeller: r.bestSeller,
    addedAt: r.createdAt.toISOString(),
  };
}

/** Every book visible in the shop (cached; refreshed when the admin or an order changes them). */
export const getShopBooks = unstable_cache(
  async (): Promise<Book[]> => {
    const db = await getDb();
    const rows = await db.select().from(books).where(eq(books.active, true)).orderBy(books.createdAt, books.id);
    return rows.map(rowToBook);
  },
  ["shop-books"],
  { tags: [BOOKS_TAG] },
);

export async function getShopBookBySlug(slug: string) {
  return (await getShopBooks()).find((b) => b.slug === slug);
}

/* ---------------- Admin (never cached) ---------------- */

export async function adminListBooks() {
  const db = await getDb();
  return db.select().from(books).orderBy(desc(books.active), desc(books.updatedAt));
}

export async function adminGetBook(id: string) {
  const db = await getDb();
  const [row] = await db.select().from(books).where(eq(books.id, id)).limit(1);
  return row;
}
