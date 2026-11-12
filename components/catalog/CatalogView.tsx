"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Search, SearchX, SlidersHorizontal, X } from "lucide-react";
import {
  LEVELS,
  SUBJECTS,
  getLevel,
  getYear,
  sectionLabel,
  subjectLabel,
  yearsOf,
  YEARS,
  type LevelId,
} from "@/lib/curriculum";
import { filterBooks, maxPriceOf, sortBooks, subjectsFor, type SortKey } from "@/lib/catalog";
import { useBooks } from "@/components/providers/BooksProvider";
import { formatPrice } from "@/lib/format";
import { BookGrid } from "@/components/books/BookGrid";
import { BookFan, pickVaried } from "@/components/books/BookFan";
import { Button } from "@/components/ui/Button";

const SORTS: { id: SortKey; label: string }[] = [
  { id: "pertinence", label: "Pertinence" },
  { id: "nouveautes", label: "Nouveautés" },
  { id: "prix-asc", label: "Prix croissant" },
  { id: "prix-desc", label: "Prix décroissant" },
];

const fieldCls =
  "h-12 w-full cursor-pointer rounded-xl border border-line bg-white px-3 text-[15px] text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:bg-sand disabled:text-ink-muted";
const labelCls = "mb-1.5 block text-sm font-semibold text-ink";

export function CatalogView() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const books = useBooks();
  const MAX_PRICE = useMemo(() => maxPriceOf(books), [books]);

  // URL is the single source of truth for filters (shareable, back button works).
  const yearParam = getYear(sp.get("annee"));
  const level = (getLevel(sp.get("niveau"))?.id ?? yearParam?.level) as LevelId | undefined;
  const year = yearParam && (!level || yearParam.level === level) ? yearParam : undefined;
  const sectionId = year && year.sections.includes(sp.get("section") ?? "") ? sp.get("section")! : undefined;
  const subject = sp.get("matiere") && SUBJECTS[sp.get("matiere")!] ? sp.get("matiere")! : undefined;
  const maxPriceRaw = Number(sp.get("prix"));
  const maxPrice = maxPriceRaw > 0 && maxPriceRaw < MAX_PRICE ? maxPriceRaw : undefined;
  const query = sp.get("q") ?? "";
  const inStockOnly = sp.get("dispo") === "1";
  const sort = (SORTS.find((s) => s.id === sp.get("tri"))?.id ?? "pertinence") as SortKey;

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [queryDraft, setQueryDraft] = useState(query);
  const [priceDraft, setPriceDraft] = useState(maxPrice ?? MAX_PRICE);
  const [lastQuery, setLastQuery] = useState(query);
  const [lastPrice, setLastPrice] = useState(maxPrice);
  if (lastQuery !== query) {
    setLastQuery(query);
    setQueryDraft(query);
  }
  if (lastPrice !== maxPrice) {
    setLastPrice(maxPrice);
    setPriceDraft(maxPrice ?? MAX_PRICE);
  }

  const update = (changes: Record<string, string | undefined>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // Debounced search-as-you-type
  useEffect(() => {
    if (queryDraft === query) return;
    const t = setTimeout(() => update({ q: queryDraft.trim() || undefined }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryDraft]);

  useEffect(() => {
    if (!filtersOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFiltersOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [filtersOpen]);

  const base = { level, yearId: year?.id, sectionId, maxPrice, query, inStockOnly };
  const results = useMemo(
    () => sortBooks(filterBooks(books, { ...base, subject }), sort),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [books, level, year?.id, sectionId, subject, maxPrice, query, inStockOnly, sort],
  );
  const subjectOptions = useMemo(
    () => subjectsFor(books, { level, yearId: year?.id, sectionId }),
    [books, level, year?.id, sectionId],
  );

  const chips: { label: string; clear: Record<string, undefined> }[] = [];
  if (query) chips.push({ label: `« ${query} »`, clear: { q: undefined } });
  if (level) chips.push({ label: getLevel(level)!.label, clear: { niveau: undefined, annee: undefined, section: undefined } });
  if (year) chips.push({ label: year.label, clear: { annee: undefined, section: undefined } });
  if (sectionId) chips.push({ label: sectionLabel(sectionId)!, clear: { section: undefined } });
  if (subject) chips.push({ label: subjectLabel(subject), clear: { matiere: undefined } });
  if (maxPrice) chips.push({ label: `≤ ${formatPrice(maxPrice)}`, clear: { prix: undefined } });
  if (inStockOnly) chips.push({ label: "Disponibles", clear: { dispo: undefined } });

  const headerBooks = useMemo(() => pickVaried(results), [results]);

  const title = year ? year.label : level ? getLevel(level)!.fullLabel : "Tous nos livres";

  const filters = (
    <div className="space-y-6">
      <div>
        <span className={labelCls} id="lbl-niveau">Niveau</span>
        <div className="grid grid-cols-3 gap-2" role="group" aria-labelledby="lbl-niveau">
          {LEVELS.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={level === l.id}
              onClick={() =>
                update({ niveau: level === l.id ? undefined : l.id, annee: undefined, section: undefined, matiere: undefined })
              }
              className="min-h-11 cursor-pointer rounded-xl border border-line bg-white px-2 text-sm font-semibold text-ink transition-colors hover:border-brand/50 aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white"
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="f-annee" className={labelCls}>Année scolaire</label>
        <select
          id="f-annee"
          className={fieldCls}
          value={year?.id ?? ""}
          onChange={(e) => {
            const y = getYear(e.target.value);
            update({ annee: y?.id, niveau: y?.level ?? level, section: undefined, matiere: undefined });
          }}
        >
          <option value="">Toutes les années</option>
          {(level ? yearsOf(level) : YEARS).map((y) => (
            <option key={y.id} value={y.id}>
              {level ? y.label : `${getLevel(y.level)!.label} — ${y.label}`}
            </option>
          ))}
        </select>
      </div>

      {year && year.sections.length > 0 && (
        <div>
          <label htmlFor="f-section" className={labelCls}>Section</label>
          <select
            id="f-section"
            className={fieldCls}
            value={sectionId ?? ""}
            onChange={(e) => update({ section: e.target.value || undefined, matiere: undefined })}
          >
            <option value="">Toutes les sections</option>
            {year.sections.map((s) => (
              <option key={s} value={s}>{sectionLabel(s)}</option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label htmlFor="f-matiere" className={labelCls}>Matière</label>
        <select
          id="f-matiere"
          className={fieldCls}
          value={subject ?? ""}
          onChange={(e) => update({ matiere: e.target.value || undefined })}
        >
          <option value="">Toutes les matières</option>
          {subjectOptions.map((s) => (
            <option key={s.id} value={s.id}>{subjectLabel(s.id)} ({s.count})</option>
          ))}
          {subject && !subjectOptions.some((s) => s.id === subject) && (
            <option value={subject}>{subjectLabel(subject)} (0)</option>
          )}
        </select>
      </div>

      <div>
        <label htmlFor="f-prix" className={labelCls}>
          Prix maximum : <span className="tabular text-brand-strong">{formatPrice(priceDraft)}</span>
        </label>
        <input
          id="f-prix"
          type="range"
          min={5}
          max={MAX_PRICE}
          step={1}
          value={priceDraft}
          onChange={(e) => setPriceDraft(Number(e.target.value))}
          onPointerUp={() => update({ prix: priceDraft < MAX_PRICE ? String(priceDraft) : undefined })}
          onKeyUp={() => update({ prix: priceDraft < MAX_PRICE ? String(priceDraft) : undefined })}
          className="h-11 w-full cursor-pointer accent-brand"
        />
        <div className="tabular flex justify-between text-xs text-ink-muted">
          <span>5 DT</span>
          <span>{MAX_PRICE} DT</span>
        </div>
      </div>

      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px] font-semibold">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => update({ dispo: e.target.checked ? "1" : undefined })}
          className="size-5 cursor-pointer accent-brand"
        />
        Seulement les livres disponibles
      </label>
    </div>
  );

  return (
    <div className="container-page py-8 sm:py-10">
      <nav aria-label="Fil d'Ariane" className="text-sm text-ink-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-ink">Accueil</Link></li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="font-semibold text-ink">Nos livres</li>
        </ol>
      </nav>

      {/* Header band: same warm gradient, dot grid and 3D covers as the home hero */}
      <div className="group relative isolate mt-3 overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-brand-soft/70 via-paper to-sand px-5 py-6 shadow-[var(--shadow-card)] sm:px-8 sm:py-8">
        <div aria-hidden className="absolute inset-0 -z-10 opacity-60 [background-image:radial-gradient(var(--color-line)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_right,black,transparent_75%)]" />
        <div className="flex items-center justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-brand">{level ? getLevel(level)!.label : "Catalogue"}</p>
            <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{title}</h1>
            <p className="mt-1 text-ink-muted" aria-live="polite">
              {results.length} livre{results.length > 1 ? "s" : ""}
              {sectionId ? ` · ${sectionLabel(sectionId)}` : ""}
              {subject ? ` · ${subjectLabel(subject)}` : ""}
            </p>
          </div>
          {headerBooks.length > 0 && <BookFan books={headerBooks} className="mr-2 hidden h-28 w-44 shrink-0 sm:block" />}
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor="catalog-search" className="sr-only">Rechercher dans le catalogue</label>
          <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-muted" />
          <input
            id="catalog-search"
            type="search"
            value={queryDraft}
            onChange={(e) => setQueryDraft(e.target.value)}
            placeholder="Rechercher un titre, une matière, une année…"
            className="h-12 w-full rounded-xl border border-line bg-white pl-12 pr-4 text-[15px] focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </div>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            className="h-12 flex-1 rounded-xl lg:hidden"
            onClick={() => setFiltersOpen(true)}
            aria-expanded={filtersOpen}
            aria-controls="filters-drawer"
          >
            <SlidersHorizontal aria-hidden className="size-4" /> Filtres
            {chips.length > 0 && (
              <span className="tabular grid size-5 place-items-center rounded-full bg-brand text-xs text-white">{chips.length}</span>
            )}
          </Button>
          <div className="flex-1 sm:w-52 sm:flex-none">
            <label htmlFor="f-tri" className="sr-only">Trier par</label>
            <select id="f-tri" className={`${fieldCls} h-12`} value={sort} onChange={(e) => update({ tri: e.target.value === "pertinence" ? undefined : e.target.value })}>
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>Trier : {s.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {chips.length > 0 && (
        <ul className="mt-4 flex flex-wrap items-center gap-2" aria-label="Filtres actifs">
          {chips.map((c) => (
            <li key={c.label}>
              <button
                type="button"
                onClick={() => update(c.clear)}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-brand-soft px-3 text-sm font-semibold text-brand-strong hover:bg-orange-200"
                aria-label={`Retirer le filtre ${c.label}`}
              >
                {c.label} <X aria-hidden className="size-3.5" />
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => router.replace(pathname, { scroll: false })}
              className="min-h-9 cursor-pointer rounded-full px-3 text-sm font-semibold text-ink-muted underline underline-offset-2 hover:text-ink"
            >
              Tout effacer
            </button>
          </li>
        </ul>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[17rem_1fr]">
        <aside className="hidden lg:block" aria-label="Filtres">
          <div className="sticky top-24 rounded-2xl border border-line bg-card p-5 shadow-sm">
            <h2 className="mb-5 font-heading text-lg font-semibold">Filtres</h2>
            {filters}
          </div>
        </aside>

        <div>
          {results.length > 0 ? (
            <BookGrid books={results} />
          ) : (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-card px-6 py-16 text-center">
              <SearchX aria-hidden className="size-10 text-ink-muted" />
              <p className="mt-4 font-heading text-lg font-semibold">Aucun livre ne correspond à ces critères</p>
              <p className="mt-1 max-w-md text-ink-muted">Essayez de retirer un filtre ou de modifier votre recherche.</p>
              <Button className="mt-6" onClick={() => router.replace(pathname, { scroll: false })}>
                Effacer les filtres
              </Button>
            </div>
          )}
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-labelledby="filters-title">
          <button type="button" aria-label="Fermer les filtres" className="absolute inset-0 cursor-default bg-ink/40" onClick={() => setFiltersOpen(false)} />
          <div id="filters-drawer" className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-3xl bg-paper shadow-xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <h2 id="filters-title" className="font-heading text-lg font-semibold">Filtres</h2>
              <button type="button" autoFocus className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-sand" aria-label="Fermer les filtres" onClick={() => setFiltersOpen(false)}>
                <X aria-hidden className="size-6" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">{filters}</div>
            <div className="border-t border-line p-4">
              <Button size="lg" className="w-full" onClick={() => setFiltersOpen(false)}>
                Voir {results.length} livre{results.length > 1 ? "s" : ""}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
