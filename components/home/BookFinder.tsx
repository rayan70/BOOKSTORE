"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ArrowRight, Check, RotateCcw, SearchX } from "lucide-react";
import {
  LEVELS,
  LEVEL_STYLE,
  getYear,
  sectionLabel,
  subjectLabel,
  yearsOf,
  type LevelId,
} from "@/lib/curriculum";
import { filterBooks, subjectsFor } from "@/lib/catalog";
import { useBooks } from "@/components/providers/BooksProvider";
import { BookGrid } from "@/components/books/BookGrid";
import { buttonClass } from "@/components/ui/Button";
import { STORE } from "@/lib/store-config";

function Chip({
  selected,
  onClick,
  children,
  sub,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  sub?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex min-h-12 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-center text-[15px] font-semibold transition-colors duration-150 ${
        selected
          ? "border-brand bg-brand text-white shadow-sm"
          : "border-line bg-white text-ink hover:border-brand/50 hover:bg-brand-soft/50"
      }`}
    >
      {selected && <Check aria-hidden className="size-4 shrink-0" />}
      <span>
        {children}
        {sub && <span className={`ml-1 text-sm font-normal ${selected ? "text-white/85" : "text-ink-muted"}`}>{sub}</span>}
      </span>
    </button>
  );
}

function Step({ n, title, done, children }: { n: number; title: string; done: boolean; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 flex items-center gap-2.5 font-heading text-base font-semibold text-ink">
        <span
          aria-hidden
          className={`grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold ${
            done ? "bg-success text-white" : "bg-ink text-white"
          }`}
        >
          {done ? <Check className="size-4" /> : n}
        </span>
        <span>
          <span className="sr-only">Étape {n} : </span>
          {title}
        </span>
      </legend>
      {children}
    </fieldset>
  );
}

export function BookFinder() {
  const [level, setLevel] = useState<LevelId | null>(null);
  const [yearId, setYearId] = useState<string | null>(null);
  const [sectionId, setSectionId] = useState<string | null>(null);
  const [subject, setSubject] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const year = getYear(yearId);
  const needsSection = !!year && year.sections.length > 0;
  const readyForSubject = !!year && (!needsSection || !!sectionId);

  const books = useBooks();
  const subjects = useMemo(
    () => (readyForSubject ? subjectsFor(books, { yearId: yearId!, sectionId: sectionId ?? undefined }) : []),
    [books, readyForSubject, yearId, sectionId],
  );

  const results = useMemo(
    () =>
      readyForSubject
        ? filterBooks(books, { yearId: yearId!, sectionId: sectionId ?? undefined, subject: subject ?? undefined })
        : [],
    [books, readyForSubject, yearId, sectionId, subject],
  );

  const totalSteps = needsSection ? 4 : 3;
  const currentStep = !level ? 1 : !year ? 2 : needsSection && !sectionId ? 3 : totalSteps;

  const scrollToResults = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() =>
      resultsRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }),
    );
  };

  const reset = () => {
    setLevel(null);
    setYearId(null);
    setSectionId(null);
    setSubject(null);
  };

  const params = new URLSearchParams();
  if (level) params.set("niveau", level);
  if (yearId) params.set("annee", yearId);
  if (sectionId) params.set("section", sectionId);
  if (subject) params.set("matiere", subject);

  const summary = [
    year?.label,
    sectionLabel(sectionId),
    subject ? subjectLabel(subject) : "toutes les matières",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <section id="trouver" aria-labelledby="finder-title" className="container-page scroll-mt-20 pb-14 sm:pb-16">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-card p-5 shadow-xl shadow-ink/5 sm:p-8 lg:p-10">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-teal-600 via-brand to-blue-700" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand">Recherche guidée</p>
            <h2 id="finder-title" className="mt-1 text-2xl font-bold sm:text-3xl">
              Trouvez les livres adaptés à votre niveau scolaire
            </h2>
            <p className="mt-2 text-ink-muted">Répondez à quelques questions, les livres s&apos;affichent tout de suite.</p>
          </div>
          <div className="flex items-center gap-3">
            <p className="tabular text-sm font-semibold text-ink-muted" aria-live="polite">
              Étape {currentStep} sur {totalSteps}
            </p>
            {level && (
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink-muted hover:bg-sand hover:text-ink"
              >
                <RotateCcw aria-hidden className="size-4" /> Recommencer
              </button>
            )}
          </div>
        </div>

        {/* progress bar */}
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-sand" aria-hidden>
          <div
            className="h-full rounded-full bg-brand transition-[width] duration-300"
            style={{ width: `${((currentStep - 1 + (subject ? 1 : 0)) / totalSteps) * 100}%` }}
          />
        </div>

        <div className="mt-8 space-y-8">
          <Step n={1} title="Choisissez le niveau" done={!!level}>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {LEVELS.map((l) => (
                <Chip
                  key={l.id}
                  selected={level === l.id}
                  onClick={() => {
                    if (level === l.id) return;
                    setLevel(l.id);
                    setYearId(null);
                    setSectionId(null);
                    setSubject(null);
                  }}
                >
                  {l.label}
                </Chip>
              ))}
            </div>
          </Step>

          {level && (
            <Step n={2} title="Choisissez l'année scolaire" done={!!year}>
              <div className={`grid gap-2 sm:gap-3 ${level === "lycee" ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3 sm:grid-cols-6"}`}>
                {yearsOf(level).map((y) => (
                  <Chip
                    key={y.id}
                    selected={yearId === y.id}
                    onClick={() => {
                      setYearId(y.id);
                      setSectionId(null);
                      setSubject(null);
                    }}
                  >
                    {level === "lycee" ? y.label.replace(" secondaire", "") : y.short}
                    {level === "lycee" && y.id !== "4-secondaire" && <span className="sr-only"> secondaire</span>}
                  </Chip>
                ))}
              </div>
            </Step>
          )}

          {needsSection && (
            <Step n={3} title="Choisissez la section" done={!!sectionId}>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
                {year!.sections.map((s) => (
                  <Chip
                    key={s}
                    selected={sectionId === s}
                    onClick={() => {
                      setSectionId(s);
                      setSubject(null);
                    }}
                  >
                    {sectionLabel(s)}
                  </Chip>
                ))}
              </div>
            </Step>
          )}

          {readyForSubject && (
            <Step n={totalSteps} title="Choisissez la matière" done={!!subject}>
              {subjects.length > 0 ? (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
                  <Chip selected={subject === null} onClick={() => setSubject(null)}>
                    Toutes
                  </Chip>
                  {subjects.map((s) => (
                    <Chip
                      key={s.id}
                      selected={subject === s.id}
                      sub={`(${s.count})`}
                      onClick={() => {
                        setSubject(s.id);
                        scrollToResults();
                      }}
                    >
                      {subjectLabel(s.id)}
                    </Chip>
                  ))}
                </div>
              ) : null}
            </Step>
          )}
        </div>

        {readyForSubject && (
          <div ref={resultsRef} className="mt-10 scroll-mt-24 border-t border-line pt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="font-heading text-xl font-bold" aria-live="polite">
                  {results.length} livre{results.length > 1 ? "s" : ""} trouvé{results.length > 1 ? "s" : ""}
                </h3>
                <p className="mt-0.5 text-ink-muted">{summary}</p>
              </div>
              {results.length > 4 && (
                <Link href={`/livres?${params}`} className={buttonClass("secondary")}>
                  Voir les {results.length} livres <ArrowRight aria-hidden className="size-4" />
                </Link>
              )}
            </div>

            {results.length > 0 ? (
              <div className="mt-6">
                <BookGrid books={results.slice(0, 4)} />
              </div>
            ) : (
              <div className="mt-6 flex flex-col items-center rounded-2xl bg-sand px-6 py-10 text-center">
                <SearchX aria-hidden className="size-8 text-ink-muted" />
                <p className="mt-3 font-heading font-semibold">Pas encore de livre en ligne pour ce choix</p>
                <p className="mt-1 max-w-md text-ink-muted">
                  Notre catalogue s&apos;enrichit chaque semaine. Appelez-nous, nous vérifions la disponibilité en librairie.
                </p>
                <a href={STORE.phoneHref} className={buttonClass("primary", "md", "mt-5")}>
                  Appeler la librairie
                </a>
              </div>
            )}
          </div>
        )}

        {level && !readyForSubject && (
          <p className={`mt-8 rounded-xl px-4 py-3 text-sm font-semibold ring-1 ring-inset ${LEVEL_STYLE[level].badge}`}>
            {!year ? "Choisissez l'année pour voir les livres." : "Choisissez la section pour afficher les livres adaptés."}
          </p>
        )}
      </div>
    </section>
  );
}
