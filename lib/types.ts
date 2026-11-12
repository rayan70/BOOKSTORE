import type { LevelId } from "./curriculum";

export type Availability = "in_stock" | "low_stock" | "out_of_stock";
export type BookLanguage = "Français" | "Arabe" | "Anglais" | "Bilingue";

/** Stock at or below this number shows "Stock limité". */
export const LOW_STOCK_THRESHOLD = 5;

export const availabilityOf = (stock: number): Availability =>
  stock <= 0 ? "out_of_stock" : stock <= LOW_STOCK_THRESHOLD ? "low_stock" : "in_stock";

/**
 * One product of the catalogue as the shop uses it.
 * Built from a database row in `lib/server/books.ts`.
 */
export type Book = {
  id: string;
  slug: string;
  title: string;
  /** null = not yet supplied by the bookstore; the UI shows "À renseigner". */
  author: string | null;
  publisher: string | null;
  level: LevelId;
  yearId: string;
  /** Lycée only, when the book targets specific sections. Omitted/empty = all sections of the year. */
  sectionIds?: string[];
  subject: string;
  /** Edition / school year of the edition, e.g. "2026-2027". null until verified. */
  edition: string | null;
  language: BookLanguage;
  /** Price in Tunisian dinars (TND). */
  price: number;
  availability: Availability;
  /** URL of the real cover photo. null = a typographic placeholder cover is generated. */
  coverImage: string | null;
  description: string;
  bestSeller?: boolean;
  /** ISO date the product was added, used for "Nouveautés". */
  addedAt: string;
};

export type CartLine = { bookId: string; quantity: number };
