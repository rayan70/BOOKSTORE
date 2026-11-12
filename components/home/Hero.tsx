import { ArrowRight, BadgeCheck, Layers, MapPin, Truck } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { BookCover } from "@/components/books/BookCover";
import type { Book } from "@/lib/types";
import { ILLUSTRATION_TRIO } from "@/lib/illustration";
import { YEARS } from "@/lib/curriculum";
import { GOVERNORATES } from "@/lib/store-config";
import { HeroVisual } from "./HeroVisual";

export function Hero({ books }: { books: Book[] }) {
  // One book per level for the illustration, with a preferred subject for colour variety.
  // Falls back to illustration covers when the catalogue has none (e.g. a fresh, empty database).
  const pick = (level: string, subject: string) =>
    books.find((b) => b.level === level && b.subject === subject && !b.coverImage) ??
    books.find((b) => b.level === level && !b.coverImage) ??
    ILLUSTRATION_TRIO.find((b) => b.level === level)!;
  const covers = [pick("primaire", "arabe"), pick("college", "mathematiques"), pick("lycee", "anglais")];

  // Static illustration: server-rendered, shown instantly and kept when WebGL is unavailable.
  const fallback = (
    <div className="relative size-full">
      <div className="absolute left-[8%] top-[20%] w-[30%] -rotate-6">
        <BookCover book={covers[0]} />
      </div>
      <div className="absolute left-[34%] top-[10%] z-10 w-[33%]">
        <BookCover book={covers[1]} />
      </div>
      <div className="absolute right-[6%] top-[20%] w-[30%] rotate-6">
        <BookCover book={covers[2]} />
      </div>
      <div className="absolute inset-x-[12%] bottom-[14%] h-4 rounded-full bg-ink/10 blur-md" />
    </div>
  );

  const stats = [
    { icon: Layers, value: `${YEARS.length} années`, label: "du primaire au bac" },
    { icon: MapPin, value: "Livraison", label: `${GOVERNORATES.length} gouvernorats` },
    { icon: Truck, value: "Ou retrait", label: "en librairie" },
  ];

  return (
    <section className="relative isolate overflow-hidden">
      {/* background: warm gradient + soft blobs + faint grid */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-soft/70 via-paper to-paper" />
      <div aria-hidden className="absolute -right-32 -top-32 -z-10 size-[28rem] rounded-full bg-accent/15 blur-3xl" />
      <div aria-hidden className="absolute -left-40 top-1/2 -z-10 size-[24rem] rounded-full bg-teal-200/30 blur-3xl" />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-[0.35] [background-image:radial-gradient(#eadfd2_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />

      <div className="container-page grid items-center gap-6 pb-12 pt-10 sm:pb-16 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pb-20 lg:pt-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-brand-strong shadow-sm ring-1 ring-line">
            <BadgeCheck aria-hidden className="size-4" /> Primaire · Collège · Lycée
          </p>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-ink sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
            Tous les livres pour réussir votre{" "}
            <span className="relative whitespace-nowrap text-brand">
              année scolaire
              <svg aria-hidden viewBox="0 0 300 12" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full text-accent/60">
                <path d="M2 9C60 3 140 2 298 7" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
            .
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink-muted">
            Découvrez les meilleurs livres parascolaires adaptés au programme scolaire tunisien.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="#trouver" size="lg" className="shadow-lg shadow-brand/25">
              Trouver mes livres <ArrowRight aria-hidden className="size-5" />
            </ButtonLink>
            <ButtonLink href="/livres" size="lg" variant="secondary">
              Voir tout le catalogue
            </ButtonLink>
          </div>

          <ul className="mt-9 grid max-w-xl grid-cols-3 gap-2 sm:gap-3">
            {stats.map(({ icon: Icon, value, label }) => (
              <li
                key={value}
                className="flex flex-col gap-1.5 rounded-2xl bg-white/80 px-3 py-3 ring-1 ring-line backdrop-blur sm:flex-row sm:items-center sm:gap-3 sm:px-3.5"
              >
                <Icon aria-hidden className="size-5 shrink-0 text-brand" />
                <p className="leading-tight">
                  <span className="block font-heading text-sm font-bold">{value}</span>
                  <span className="block text-xs text-ink-muted">{label}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>

        <HeroVisual books={covers} fallback={fallback} />
      </div>
    </section>
  );
}
