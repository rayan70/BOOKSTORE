import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Book } from "@/lib/types";
import { BookGrid } from "@/components/books/BookGrid";

type Props = { id: string; eyebrow: string; title: string; books: Book[]; moreHref: string; tinted?: boolean };

export function BookShelf({ id, eyebrow, title, books, moreHref, tinted = false }: Props) {
  return (
    <section aria-labelledby={id} className={tinted ? "bg-sand py-14 sm:py-16" : "py-14 sm:py-16"}>
      <div className="container-page">
        <div className="reveal flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-brand">{eyebrow}</p>
            <h2 id={id} className="mt-1 text-2xl font-bold sm:text-3xl">
              {title}
            </h2>
          </div>
          <Link
            href={moreHref}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-2 font-semibold text-brand hover:text-brand-strong"
          >
            Tout voir <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
        <div className="mt-8">
          <BookGrid books={books} />
        </div>
      </div>
    </section>
  );
}
