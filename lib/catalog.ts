import { getYear, sectionLabel, subjectLabel, type LevelId } from "./curriculum";
import type { Book } from "./types";

/** Pure catalogue helpers: they work on a list of books, on the server or in the browser. */

export type BookFilter = {
  level?: LevelId;
  yearId?: string;
  sectionId?: string;
  subject?: string;
  maxPrice?: number;
  query?: string;
  inStockOnly?: boolean;
};

export type SortKey = "pertinence" | "prix-asc" | "prix-desc" | "nouveautes";

const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Text a book can be found by: title, subject, year, section, author, publisher. */
const searchableText = (b: Book) =>
  normalize(
    [
      b.title,
      subjectLabel(b.subject),
      getYear(b.yearId)?.label,
      ...(b.sectionIds ?? []).map((s) => sectionLabel(s)),
      b.author,
      b.publisher,
      b.language,
    ]
      .filter(Boolean)
      .join(" "),
  );

export function filterBooks(books: Book[], f: BookFilter): Book[] {
  const terms = f.query ? normalize(f.query).split(/\s+/).filter(Boolean) : [];
  return books.filter((b) => {
    if (f.level && b.level !== f.level) return false;
    if (f.yearId && b.yearId !== f.yearId) return false;
    // A book without sections is valid for every section of its year.
    if (f.sectionId && b.sectionIds?.length && !b.sectionIds.includes(f.sectionId)) return false;
    if (f.subject && b.subject !== f.subject) return false;
    if (f.maxPrice != null && b.price > f.maxPrice) return false;
    if (f.inStockOnly && b.availability === "out_of_stock") return false;
    if (terms.length) {
      const text = searchableText(b);
      if (!terms.every((t) => text.includes(t))) return false;
    }
    return true;
  });
}

export function sortBooks(books: Book[], sort: SortKey): Book[] {
  const copy = [...books];
  switch (sort) {
    case "prix-asc":
      return copy.sort((a, b) => a.price - b.price);
    case "prix-desc":
      return copy.sort((a, b) => b.price - a.price);
    case "nouveautes":
      return copy.sort((a, b) => b.addedAt.localeCompare(a.addedAt));
    default:
      return copy;
  }
}

/** Best sellers, interleaved by level and preferring different subjects. */
export function bestSellers(books: Book[], limit = 8) {
  const byLevel = (["primaire", "college", "lycee"] as LevelId[]).map((l) =>
    books.filter((b) => b.bestSeller && b.level === l),
  );
  const out: Book[] = [];
  const usedSubjects = new Set<string>();
  while (out.length < limit && byLevel.some((g) => g.length)) {
    for (const g of byLevel) {
      if (!g.length || out.length >= limit) continue;
      const idx = Math.max(0, g.findIndex((b) => !usedSubjects.has(b.subject)));
      const [book] = g.splice(idx, 1);
      usedSubjects.add(book.subject);
      out.push(book);
    }
  }
  return out;
}

export const newArrivals = (books: Book[], limit = 8) =>
  [...books].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, limit);

export const relatedBooks = (books: Book[], book: Book, limit = 4) =>
  books
    .filter((b) => b.id !== book.id && (b.yearId === book.yearId || b.subject === book.subject))
    .sort((a, b) => Number(b.yearId === book.yearId) - Number(a.yearId === book.yearId))
    .slice(0, limit);

/** Subjects that have at least one book for the given selection, in catalogue order. */
export function subjectsFor(books: Book[], f: Omit<BookFilter, "subject">): { id: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const b of filterBooks(books, f)) counts.set(b.subject, (counts.get(b.subject) ?? 0) + 1);
  return [...counts].map(([id, count]) => ({ id, count }));
}

export const maxPriceOf = (books: Book[]) => Math.max(10, Math.ceil(Math.max(0, ...books.map((b) => b.price))));
