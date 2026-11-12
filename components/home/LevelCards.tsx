import Link from "next/link";
import { ArrowRight, Backpack, GraduationCap, School } from "lucide-react";
import { LEVELS, LEVEL_STYLE, type LevelId } from "@/lib/curriculum";
import { filterBooks } from "@/lib/catalog";
import type { Book } from "@/lib/types";
import { BookCover } from "@/components/books/BookCover";

const ICONS: Record<LevelId, typeof Backpack> = {
  primaire: Backpack,
  college: School,
  lycee: GraduationCap,
};

export function LevelCards({ books }: { books: Book[] }) {
  return (
    <section aria-labelledby="levels-title" className="container-page py-14 sm:py-16">
      <div className="reveal max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand">Par niveau</p>
        <h2 id="levels-title" className="mt-1 text-2xl font-bold sm:text-3xl">
          Choisissez votre niveau
        </h2>
        <p className="mt-2 text-ink-muted">Tous nos livres sont classés par niveau, année et matière.</p>
      </div>

      <ul className="mt-8 grid gap-4 md:grid-cols-3 md:gap-6">
        {LEVELS.map((l) => {
          const Icon = ICONS[l.id];
          const style = LEVEL_STYLE[l.id];
          const levelBooks = filterBooks(books, { level: l.id });
          // two different-looking books to illustrate the level
          const first = levelBooks[0];
          const second = levelBooks.find((b) => b.subject !== first?.subject) ?? levelBooks[1];
          return (
            <li key={l.id} className="reveal">
              <Link
                href={`/livres?niveau=${l.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/10"
              >
                <div className={`relative h-40 sm:h-48 ${style.tint}`}>
                  <div aria-hidden className="absolute inset-0 [background-image:radial-gradient(rgb(20_33_61/0.08)_1px,transparent_1px)] [background-size:16px_16px]" />
                  <span className={`absolute left-4 top-4 grid size-11 place-items-center rounded-xl text-white shadow-sm ${style.solid}`}>
                    <Icon aria-hidden className="size-6" strokeWidth={1.75} />
                  </span>
                  {first && (
                    <div aria-hidden className="absolute bottom-0 right-[34%] w-[26%] translate-y-[16%] -rotate-6 transition-transform duration-500 group-hover:-translate-y-1 group-hover:-rotate-3">
                      <BookCover book={first} size="sm" interactive={false} />
                    </div>
                  )}
                  {second && (
                    <div aria-hidden className="absolute bottom-0 right-[8%] w-[28%] translate-y-[8%] rotate-3 transition-transform duration-500 group-hover:-translate-y-3 group-hover:rotate-6">
                      <BookCover book={second} size="sm" interactive={false} />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 items-end justify-between gap-4 p-5 sm:p-6">
                  <div>
                    <h3 className="font-heading text-xl font-bold text-ink sm:text-2xl">{l.label}</h3>
                    <p className="mt-1 text-ink-muted">{l.description}</p>
                    <p className="mt-0.5 text-sm text-ink-muted">
                      {l.ages} · {levelBooks.length} livre{levelBooks.length > 1 ? "s" : ""}
                    </p>
                  </div>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-strong transition-colors duration-200 group-hover:bg-brand group-hover:text-white">
                    <ArrowRight aria-hidden className="size-5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    <span className="sr-only">Voir les livres {l.label}</span>
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
