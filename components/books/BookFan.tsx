import type { Book } from "@/lib/types";
import { BookCover } from "./BookCover";

const POSES = [
  "left-0 bottom-0 w-[34%] -rotate-6 z-0",
  "left-[31%] bottom-[8%] w-[38%] z-10",
  "right-0 bottom-0 w-[34%] rotate-6 z-0",
];

/** Up to three 3D book covers fanned out (decorative). Hovering the closest `.group` lifts them. */
export function BookFan({ books, className = "" }: { books: Book[]; className?: string }) {
  const shown = books.slice(0, 3);
  return (
    <div aria-hidden className={`relative ${className}`}>
      {shown.map((b, i) => (
        <div
          key={b.id + i}
          className={`absolute transition-transform duration-500 ease-[var(--ease-book)] group-hover:-translate-y-1.5 ${POSES[shown.length === 1 ? 1 : shown.length === 2 && i === 1 ? 2 : i]}`}
        >
          <BookCover book={b} size="sm" interactive={false} />
        </div>
      ))}
    </div>
  );
}

/** Picks up to three books with different subjects (for colour variety). */
export function pickVaried(books: Book[], count = 3) {
  const out: Book[] = [];
  const seen = new Set<string>();
  for (const b of books) {
    if (out.length >= count) break;
    if (!seen.has(b.subject)) {
      seen.add(b.subject);
      out.push(b);
    }
  }
  for (const b of books) {
    if (out.length >= count) break;
    if (!out.includes(b)) out.push(b);
  }
  return out;
}
