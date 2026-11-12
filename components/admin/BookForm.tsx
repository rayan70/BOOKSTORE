"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { CircleAlert, Loader2 } from "lucide-react";
import { saveBook, type BookFormState } from "@/app/admin/(panel)/livres/actions";
import { LEVELS, SUBJECTS, getYear, sectionLabel, yearsOf, type LevelId } from "@/lib/curriculum";
import { availabilityOf, type Book, type BookLanguage } from "@/lib/types";
import { BookCover } from "@/components/books/BookCover";
import type { BookRow } from "@/db/schema";

const LANGUAGES: BookLanguage[] = ["Français", "Arabe", "Anglais", "Bilingue"];

const inputCls = (invalid?: boolean) =>
  `h-11 w-full rounded-xl border bg-white px-3 text-[15px] focus:outline-none focus:ring-2 ${
    invalid ? "border-danger focus:ring-danger/20" : "border-line focus:border-brand focus:ring-brand/20"
  }`;

function Field({ id, label, error, hint, children, optional }: {
  id: string; label: string; error?: string; hint?: string; children: React.ReactNode; optional?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label} {optional && <span className="font-normal text-ink-muted">(facultatif)</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-sm text-ink-muted">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-danger">
          <CircleAlert aria-hidden className="size-4 shrink-0" /> {error}
        </p>
      )}
    </div>
  );
}

export function BookForm({ book }: { book?: BookRow }) {
  const [state, action, pending] = useActionState<BookFormState, FormData>(saveBook, {});
  const fe = state.fieldErrors ?? {};

  const [level, setLevel] = useState<LevelId>((book?.level as LevelId) ?? "primaire");
  const [yearId, setYearId] = useState(book?.yearId ?? yearsOf((book?.level as LevelId) ?? "primaire")[0].id);
  const [sectionIds, setSectionIds] = useState<string[]>(book?.sectionIds ?? []);
  const [subject, setSubject] = useState(book?.subject ?? "mathematiques");
  const [title, setTitle] = useState(book?.title ?? "");
  const [coverImage, setCoverImage] = useState(book?.coverImage ?? "");
  const year = getYear(yearId);

  const preview: Book = {
    id: "preview", slug: "", title: title || "Titre du livre", author: null, publisher: null, level, yearId, subject,
    edition: null, language: "Français", price: 0, availability: availabilityOf(1),
    coverImage: /^https:\/\/\S+$|^\/\S+$/.test(coverImage) ? coverImage : null, description: "", addedAt: "",
  };

  const err = (k: string) => ({ "aria-invalid": !!fe[k] || undefined, "aria-describedby": fe[k] ? `f-${k}-error` : undefined });

  return (
    <form
      // Submitting via onSubmit (not `action`) keeps the typed values if validation fails.
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
      noValidate
      className="admin-form grid gap-6 lg:grid-cols-[1fr_17rem]"
    >
      {book && <input type="hidden" name="id" value={book.id} />}

      <div className="space-y-6">
        {state.error && (
          <p role="alert" className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 font-semibold text-danger ring-1 ring-red-200">
            <CircleAlert aria-hidden className="size-5" /> {state.error}
          </p>
        )}

        <fieldset className="space-y-4 rounded-2xl border border-line bg-card p-5 sm:p-6">
          <legend className="px-1 font-heading text-lg font-semibold">Informations</legend>
          <Field id="f-title" label="Titre" error={fe.title}>
            <input id="f-title" name="title" required value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls(!!fe.title)} {...err("title")} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="f-author" label="Auteur" optional error={fe.author}>
              <input id="f-author" name="author" defaultValue={book?.author ?? ""} className={inputCls(!!fe.author)} />
            </Field>
            <Field id="f-publisher" label="Éditeur" optional error={fe.publisher}>
              <input id="f-publisher" name="publisher" defaultValue={book?.publisher ?? ""} className={inputCls(!!fe.publisher)} />
            </Field>
            <Field id="f-edition" label="Édition" optional hint="Ex. 2026-2027" error={fe.edition}>
              <input id="f-edition" name="edition" defaultValue={book?.edition ?? ""} className={inputCls(!!fe.edition)} />
            </Field>
            <Field id="f-language" label="Langue" error={fe.language}>
              <select id="f-language" name="language" defaultValue={book?.language ?? "Français"} className={`${inputCls(!!fe.language)} cursor-pointer`}>
                {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </Field>
          </div>
          <Field id="f-description" label="Description courte" optional error={fe.description}>
            <textarea id="f-description" name="description" rows={4} defaultValue={book?.description ?? ""}
              className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-[15px] focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
          </Field>
        </fieldset>

        <fieldset className="space-y-4 rounded-2xl border border-line bg-card p-5 sm:p-6">
          <legend className="px-1 font-heading text-lg font-semibold">Classement scolaire</legend>
          <div>
            <span id="lbl-level" className="mb-1.5 block text-sm font-semibold">Niveau</span>
            <div role="radiogroup" aria-labelledby="lbl-level" className="grid grid-cols-3 gap-2">
              {LEVELS.map((l) => (
                <label key={l.id} className="flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-line bg-white px-2 text-sm font-semibold has-[:checked]:border-brand has-[:checked]:bg-brand has-[:checked]:text-white">
                  <input
                    type="radio" name="level" value={l.id} checked={level === l.id} className="sr-only"
                    onChange={() => { setLevel(l.id); setYearId(yearsOf(l.id)[0].id); setSectionIds([]); }}
                  />
                  {l.label}
                </label>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="f-yearId" label="Année scolaire" error={fe.yearId}>
              <select id="f-yearId" name="yearId" value={yearId} onChange={(e) => { setYearId(e.target.value); setSectionIds([]); }}
                className={`${inputCls(!!fe.yearId)} cursor-pointer`} {...err("yearId")}>
                {yearsOf(level).map((y) => <option key={y.id} value={y.id}>{y.label}</option>)}
              </select>
            </Field>
            <Field id="f-subject" label="Matière" error={fe.subject}>
              <select id="f-subject" name="subject" value={subject} onChange={(e) => setSubject(e.target.value)}
                className={`${inputCls(!!fe.subject)} cursor-pointer`} {...err("subject")}>
                {Object.entries(SUBJECTS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </Field>
          </div>
          {year && year.sections.length > 0 && (
            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold">
                Sections <span className="font-normal text-ink-muted">(aucune cochée = toutes les sections)</span>
              </legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {year.sections.map((s) => (
                  <label key={s} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-line bg-white px-3 text-sm has-[:checked]:border-brand has-[:checked]:bg-brand-soft/50">
                    <input
                      type="checkbox" name="sectionIds" value={s} checked={sectionIds.includes(s)} className="size-4 accent-brand"
                      onChange={(e) => setSectionIds((cur) => (e.target.checked ? [...cur, s] : cur.filter((x) => x !== s)))}
                    />
                    {sectionLabel(s)}
                  </label>
                ))}
              </div>
              {fe.sectionIds && <p className="mt-1 text-sm font-semibold text-danger">{fe.sectionIds}</p>}
            </fieldset>
          )}
        </fieldset>

        <fieldset className="space-y-4 rounded-2xl border border-line bg-card p-5 sm:p-6">
          <legend className="px-1 font-heading text-lg font-semibold">Prix et stock</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="f-price" label="Prix (DT)" hint="Ex. 12,500" error={fe.price}>
              <input id="f-price" name="price" inputMode="decimal" required defaultValue={book ? (book.priceMillimes / 1000).toFixed(3).replace(".", ",") : ""}
                className={`${inputCls(!!fe.price)} tabular`} {...err("price")} />
            </Field>
            <Field id="f-stock" label="Stock (exemplaires)" error={fe.stock}>
              <input id="f-stock" name="stock" type="number" inputMode="numeric" min={0} required defaultValue={book?.stock ?? 0}
                className={`${inputCls(!!fe.stock)} tabular`} {...err("stock")} />
            </Field>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-6">
            <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
              <input type="checkbox" name="active" defaultChecked={book?.active ?? true} className="size-5 accent-brand" />
              Visible dans la boutique
            </label>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
              <input type="checkbox" name="bestSeller" defaultChecked={book?.bestSeller ?? false} className="size-5 accent-brand" />
              Meilleure vente
            </label>
          </div>
        </fieldset>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-20 lg:h-fit">
        <div className="rounded-2xl border border-line bg-card p-5">
          <p className="text-sm font-semibold">Aperçu</p>
          <div className="mx-auto mt-3 w-32 px-2">
            <BookCover book={preview} interactive={false} />
          </div>
          <div className="mt-5">
            <Field id="f-coverImage" label="Photo de couverture" optional hint="Lien https://… vers la photo. Vide = couverture générée." error={fe.coverImage}>
              <input id="f-coverImage" name="coverImage" type="url" value={coverImage} onChange={(e) => setCoverImage(e.target.value)}
                placeholder="https://…" className={inputCls(!!fe.coverImage)} {...err("coverImage")} />
            </Field>
          </div>
        </div>
        <button type="submit" disabled={pending}
          className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand px-6 font-semibold text-white shadow-sm hover:bg-brand-strong disabled:opacity-60">
          {pending && <Loader2 aria-hidden className="size-5 animate-spin" />}
          {book ? "Enregistrer" : "Ajouter le livre"}
        </button>
        <Link href="/admin/livres" className="flex min-h-11 items-center justify-center rounded-full text-sm font-semibold text-ink-muted hover:bg-sand hover:text-ink">
          Annuler
        </Link>
      </aside>
    </form>
  );
}
