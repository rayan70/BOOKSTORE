import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Truck, Store } from "lucide-react";
import { getShopBookBySlug, getShopBooks } from "@/lib/server/books";
import { relatedBooks } from "@/lib/catalog";
import { LEVEL_STYLE, getLevel, getYear, sectionLabel, subjectLabel } from "@/lib/curriculum";
import { formatPrice } from "@/lib/format";
import { BookViewer } from "@/components/books/BookViewer";
import { AvailabilityBadge } from "@/components/books/AvailabilityBadge";
import { BookGrid } from "@/components/books/BookGrid";
import { ProductPurchase } from "@/components/books/ProductPurchase";

export async function generateStaticParams() {
  return (await getShopBooks()).map((b) => ({ slug: b.slug }));
}

export async function generateMetadata(props: PageProps<"/livres/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const book = await getShopBookBySlug(slug);
  if (!book) return {};
  return { title: `${book.title} — ${getYear(book.yearId)?.label}`, description: book.description };
}

const TO_FILL = <span className="italic text-ink-muted">À renseigner</span>;

export default async function BookPage(props: PageProps<"/livres/[slug]">) {
  const { slug } = await props.params;
  const book = await getShopBookBySlug(slug);
  if (!book) notFound();

  const level = getLevel(book.level)!;
  const year = getYear(book.yearId)!;
  const sections = book.sectionIds?.map((s) => sectionLabel(s)).join(", ");
  const related = relatedBooks(await getShopBooks(), book);

  const details: [string, React.ReactNode][] = [
    ["Auteur", book.author ?? TO_FILL],
    ["Éditeur", book.publisher ?? TO_FILL],
    ["Niveau", level.fullLabel],
    ["Année scolaire", year.label],
    ...(year.sections.length ? ([["Section", sections ?? "Toutes les sections"]] as [string, React.ReactNode][]) : []),
    ["Matière", subjectLabel(book.subject)],
    ["Édition", book.edition ?? TO_FILL],
    ["Langue", book.language],
  ];

  return (
    <div className="container-page py-8 sm:py-10">
      <nav aria-label="Fil d'Ariane" className="text-sm text-ink-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-ink">Accueil</Link></li>
          <li aria-hidden>/</li>
          <li><Link href={`/livres?niveau=${level.id}`} className="hover:text-ink">{level.label}</Link></li>
          <li aria-hidden>/</li>
          <li><Link href={`/livres?annee=${year.id}`} className="hover:text-ink">{year.label}</Link></li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="font-semibold text-ink">{subjectLabel(book.subject)}</li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,24rem)_1fr] lg:gap-14">
        <div className="md:sticky md:top-24 md:self-start">
          <BookViewer book={book} />
        </div>

        <div>
          <div className="flex flex-wrap gap-2">
            <span className={`rounded-full px-2.5 py-1 text-sm font-semibold ring-1 ring-inset ${LEVEL_STYLE[book.level].badge}`}>
              {level.label} · {year.label}
            </span>
            {sections && <span className="rounded-full bg-sand px-2.5 py-1 text-sm font-semibold text-ink-muted">{sections}</span>}
          </div>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{book.title}</h1>
          <p className="mt-2 text-lg text-ink-muted">{subjectLabel(book.subject)} · {book.language}</p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <p className="tabular font-heading text-3xl font-bold">{formatPrice(book.price)}</p>
            <AvailabilityBadge availability={book.availability} />
          </div>

          <ProductPurchase book={book} />

          <ul className="mt-6 space-y-2 text-ink-muted">
            <li className="flex gap-2.5"><Truck aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" /> Livraison partout en Tunisie</li>
            <li className="flex gap-2.5"><Store aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" /> Retrait gratuit en librairie</li>
          </ul>

          <section aria-labelledby="desc-title" className="mt-10">
            <h2 id="desc-title" className="text-xl font-bold">Description</h2>
            <p className="mt-2 max-w-prose">{book.description}</p>
          </section>

          <section aria-labelledby="details-title" className="mt-8">
            <h2 id="details-title" className="text-xl font-bold">Caractéristiques</h2>
            <dl className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
              {details.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-3 px-4 py-3 sm:grid-cols-[11rem_1fr]">
                  <dt className="font-semibold text-ink-muted">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mt-16">
          <h2 id="related-title" className="text-2xl font-bold">Pour la même année</h2>
          <div className="mt-6">
            <BookGrid books={related} />
          </div>
        </section>
      )}
    </div>
  );
}
