import Link from "next/link";
import { getYear, subjectLabel, sectionLabel, LEVEL_STYLE } from "@/lib/curriculum";
import { formatPrice } from "@/lib/format";
import type { Book } from "@/lib/types";
import { BookCover } from "./BookCover";
import { AddToCartButton } from "./AddToCartButton";
import { AvailabilityBadge } from "./AvailabilityBadge";

export function BookCard({ book }: { book: Book }) {
  const year = getYear(book.yearId);
  const section = book.sectionIds?.length === 1 ? sectionLabel(book.sectionIds[0]) : undefined;

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-line bg-card p-3 shadow-sm transition-shadow duration-200 hover:shadow-md sm:p-4">
      <div className="px-2 pt-1 sm:px-3">
        <BookCover book={book} />
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        <div className="flex flex-wrap gap-1.5">
          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${LEVEL_STYLE[book.level].badge}`}>
            {year?.label}
          </span>
          {section && (
            <span className="rounded-full bg-sand px-2 py-0.5 text-xs font-semibold text-ink-muted">{section}</span>
          )}
        </div>

        <h3 className="mt-2 line-clamp-2 font-heading text-[15px] font-semibold text-ink">
          {/* stretched link: the whole card opens the product page */}
          <Link href={`/livres/${book.slug}`} className="rounded after:absolute after:inset-0 after:rounded-2xl">
            {book.title}
          </Link>
        </h3>
        <p className="mt-0.5 text-sm text-ink-muted">{subjectLabel(book.subject)}</p>

        <div className="mt-auto pt-3">
          <div className="flex flex-col gap-0.5 xl:flex-row xl:items-center xl:justify-between xl:gap-2">
            <p className="tabular whitespace-nowrap font-heading text-lg font-bold text-ink">{formatPrice(book.price)}</p>
            <AvailabilityBadge availability={book.availability} compact />
          </div>
          {/* relative z-10 keeps the button clickable above the stretched link */}
          <div className="relative z-10 mt-3">
            <AddToCartButton book={book} full />
          </div>
        </div>
      </div>
    </article>
  );
}
