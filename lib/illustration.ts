import type { LevelId } from "./curriculum";
import type { Book } from "./types";

/**
 * A book object used only to draw a decorative cover (hero, admin banner, login).
 * It never appears as a product.
 */
export function illustrationBook(level: LevelId, yearId: string, subject: string): Book {
  return {
    id: `illus-${level}-${subject}`,
    slug: "",
    title: "",
    author: null,
    publisher: null,
    level,
    yearId,
    subject,
    edition: null,
    language: "Français",
    price: 0,
    availability: "in_stock",
    coverImage: null,
    description: "",
    addedAt: "",
  };
}

/** One book per level, in the shop's subject colours. */
export const ILLUSTRATION_TRIO = [
  illustrationBook("primaire", "5-primaire", "arabe"),
  illustrationBook("college", "9-college", "mathematiques"),
  illustrationBook("lycee", "4-secondaire", "anglais"),
];
