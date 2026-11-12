import type { Book } from "@/lib/types";
import { BookCard } from "./BookCard";

export function BookGrid({ books, compact = false }: { books: Book[]; compact?: boolean }) {
  return (
    <ul
      className={`grid grid-cols-2 gap-3 sm:gap-5 ${compact ? "md:grid-cols-3 lg:grid-cols-4" : "md:grid-cols-3 lg:grid-cols-4"}`}
    >
      {books.map((b) => (
        <li key={b.id}>
          <BookCard book={b} />
        </li>
      ))}
    </ul>
  );
}
