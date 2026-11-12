import { getYear, subjectLabel, getLevel } from "@/lib/curriculum";
import { coverColors } from "@/lib/cover-style";
import type { Book } from "@/lib/types";

type Props = {
  book: Book;
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Turn the book a little more when the closest `.group` ancestor is hovered. */
  interactive?: boolean;
};

/** Thickness of the book (page block) per size. */
const DEPTH = { sm: 6, md: 14, lg: 26 } as const;

/**
 * CSS 3D book: front cover, page edge and back cover in a preserve-3d box.
 * Real photo when `coverImage` exists, otherwise a typographic cover generated from the
 * book's data (no stock imagery). The 3:4 box is always reserved to avoid layout shift.
 */
export function BookCover({ book, size = "md", className = "", interactive = true }: Props) {
  const c = coverColors(book.subject);
  const year = getYear(book.yearId);
  const level = getLevel(book.level);
  const depth = DEPTH[size];
  const titleSize = size === "lg" ? "text-[min(1.5rem,9.5cqw)]" : size === "sm" ? "text-[min(11px,9.5cqw)]" : "text-[min(0.875rem,9.5cqw)]";
  const pad = size === "sm" ? "p-2" : size === "lg" ? "p-6" : "p-3.5";

  return (
    <div className={`book3d relative aspect-[3/4] w-full ${className}`} style={{ "--d": `${depth}px` } as React.CSSProperties}>
      <div className={`book3d-inner ${interactive ? "book3d-interactive" : ""}`}>
        {/* back cover */}
        <div aria-hidden className="book3d-back rounded-r-lg rounded-l-sm" style={{ backgroundColor: c.bg }} />
        {/* page edge (right side) */}
        <div aria-hidden className="book3d-pages" />

        {/* front cover */}
        <div className="book3d-front overflow-hidden rounded-r-lg rounded-l-sm" style={{ backgroundColor: c.bg }}>
          {book.coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element -- covers may come from any CDN
            <img src={book.coverImage} alt={`Couverture : ${book.title}`} loading="lazy" className="size-full object-cover" />
          ) : (
            <div role="img" aria-label={`Couverture : ${book.title}`} className="@container relative size-full">
              <div aria-hidden className="absolute inset-y-0 left-0 w-2.5 bg-black/20" />
              <div aria-hidden className="absolute inset-y-0 left-2.5 w-px bg-white/15" />
              <div aria-hidden className="absolute -right-8 -top-8 size-28 rounded-full opacity-25" style={{ backgroundColor: c.band }} />
              {/* glossy light sweep */}
              <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-black/15" />

              <div className={`relative flex h-full flex-col ${size === "sm" ? "pl-4" : "pl-5"} ${pad}`}>
                <span className={`font-heading font-semibold uppercase tracking-wider text-white/80 ${size === "sm" ? "text-[8px]" : "text-[10px]"}`}>
                  {level?.label}
                </span>
                {size !== "sm" && (
                  <span
                    className="mt-1 inline-block self-start whitespace-nowrap rounded-md px-1.5 font-heading text-xs font-bold text-ink"
                    style={{ backgroundColor: c.band }}
                  >
                    {size === "lg" ? year?.label : year?.id === "4-secondaire" ? "Bac" : `${year?.short} année`}
                  </span>
                )}
                <span className={`mt-auto hyphens-auto font-heading font-bold leading-tight text-white ${titleSize}`}>
                  {subjectLabel(book.subject)}
                </span>
                <span aria-hidden className="mt-2 h-1 w-10 rounded-full" style={{ backgroundColor: c.band }} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
