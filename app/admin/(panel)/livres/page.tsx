import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Pencil, Plus, Search } from "lucide-react";
import { adminListBooks, rowToBook } from "@/lib/server/books";
import { getLevel, getYear, LEVELS, LEVEL_STYLE, sectionLabel, subjectLabel, type LevelId } from "@/lib/curriculum";
import { formatPrice } from "@/lib/format";
import { LOW_STOCK_THRESHOLD } from "@/lib/types";
import { BookCover } from "@/components/books/BookCover";
import { BookRowActions } from "@/components/admin/BookRowActions";
import { StockForm } from "@/components/admin/StockForm";

export const metadata: Metadata = { title: "Livres" };

const FLASH: Record<string, string> = {
  ajoute: "Livre ajouté. Il est visible dans la boutique.",
  modifie: "Modifications enregistrées.",
  supprime: "Livre supprimé.",
};

const STATES = [
  { id: "", label: "Tous" },
  { id: "visibles", label: "Visibles" },
  { id: "masques", label: "Masqués" },
  { id: "rupture", label: "Rupture" },
  { id: "faible", label: "Stock faible" },
];

export default async function AdminBooksPage(props: PageProps<"/admin/livres">) {
  const sp = await props.searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const q = str("q").trim();
  const niveau = getLevel(str("niveau"))?.id as LevelId | undefined;
  const etat = str("etat");
  const flash = FLASH[str("ok")];

  const all = await adminListBooks();
  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const rows = all.filter((r) => {
    if (niveau && r.level !== niveau) return false;
    if (etat === "visibles" && !r.active) return false;
    if (etat === "masques" && r.active) return false;
    if (etat === "rupture" && r.stock > 0) return false;
    if (etat === "faible" && (r.stock === 0 || r.stock > LOW_STOCK_THRESHOLD)) return false;
    if (q) {
      const text = norm([r.title, r.author, r.publisher, subjectLabel(r.subject), getYear(r.yearId)?.label].join(" "));
      if (!norm(q).split(/\s+/).every((t) => text.includes(t))) return false;
    }
    return true;
  });

  const href = (changes: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { q, niveau, etat, ...changes };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `/admin/livres?${s}` : "/admin/livres";
  };

  const outOfStock = all.filter((r) => r.active && r.stock === 0).length;

  return (
    <div className="admin-page">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand">Le catalogue</p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Collection de livres</h1>
          <p className="mt-1 text-ink-muted">
            {all.length} livre{all.length > 1 ? "s" : ""} · {all.filter((r) => r.active).length} visibles
            {outOfStock > 0 && <span className="font-semibold text-danger"> · {outOfStock} en rupture</span>}
          </p>
        </div>
        <Link
          href="/admin/livres/nouveau"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white shadow-sm hover:bg-brand-strong"
        >
          <Plus aria-hidden className="size-4" /> Ajouter un livre
        </Link>
      </div>

      {flash && (
        <p role="status" className="mt-5 flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 font-semibold text-success ring-1 ring-green-200">
          <CheckCircle2 aria-hidden className="size-5" /> {flash}
        </p>
      )}

      <form action="/admin/livres" className="admin-card mt-6 flex flex-col gap-3 rounded-2xl border p-3 sm:flex-row sm:p-4">
        {etat && <input type="hidden" name="etat" value={etat} />}
        <div className="relative flex-1">
          <label htmlFor="admin-q" className="sr-only">Rechercher un livre</label>
          <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
          <input
            id="admin-q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Titre, auteur, matière, année…"
            className="h-11 w-full rounded-xl border border-line bg-white pl-10 pr-3 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </div>
        <label htmlFor="admin-niveau" className="sr-only">Niveau</label>
        <select
          id="admin-niveau"
          name="niveau"
          defaultValue={niveau ?? ""}
          className="h-11 rounded-xl border border-line bg-white px-3 focus:border-brand focus:outline-none"
        >
          <option value="">Tous les niveaux</option>
          {LEVELS.map((l) => (
            <option key={l.id} value={l.id}>{l.label}</option>
          ))}
        </select>
        <button type="submit" className="min-h-11 cursor-pointer rounded-xl bg-ink px-5 text-sm font-semibold text-white hover:bg-ink/90">
          Filtrer
        </button>
      </form>

      <nav aria-label="État du stock" className="mt-4 flex flex-wrap gap-2">
        {STATES.map((s) => (
          <Link
            key={s.id}
            href={href({ etat: s.id || undefined })}
            aria-current={etat === s.id ? "page" : undefined}
            className="inline-flex min-h-9 items-center rounded-full border border-line bg-white px-3.5 text-sm font-semibold text-ink-muted hover:text-ink aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-white"
          >
            {s.label}
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-card px-6 py-14 text-center shadow-[var(--shadow-card)]">
          <p className="font-heading font-semibold">Aucun livre ne correspond.</p>
          <Link href="/admin/livres" className="mt-2 inline-block text-brand underline underline-offset-2">Effacer les filtres</Link>
        </div>
      ) : (
        <ul className="admin-card admin-book-list mt-6 divide-y divide-line overflow-hidden rounded-2xl border">
          {rows.map((r) => {
            const book = rowToBook(r);
            const year = getYear(r.yearId);
            const sections = r.sectionIds.map((s) => sectionLabel(s)).join(", ");
            return (
              <li key={r.id} className={`flex flex-col gap-4 p-4 lg:flex-row lg:items-center ${r.active ? "" : "bg-sand/60"}`}>
                <div className="flex min-w-0 flex-1 gap-4">
                  <div className="w-12 shrink-0">
                    <BookCover book={book} size="sm" interactive={false} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${LEVEL_STYLE[book.level].badge}`}>
                        {year?.label}
                      </span>
                      {sections && <span className="rounded-full bg-sand px-2 py-0.5 text-xs font-semibold text-ink-muted">{sections}</span>}
                      {!r.active && <span className="rounded-full bg-ink px-2 py-0.5 text-xs font-semibold text-white">Masqué</span>}
                      {r.bestSeller && <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-strong">Meilleure vente</span>}
                    </div>
                    <p className="mt-1 font-heading font-semibold leading-snug">{r.title}</p>
                    <p className="text-sm text-ink-muted">
                      {subjectLabel(r.subject)} · {r.language}
                      {r.author ? ` · ${r.author}` : ""}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3 lg:flex-nowrap">
                  <p className="tabular w-28 font-heading font-bold">{formatPrice(r.priceMillimes / 1000)}</p>
                  <StockForm id={r.id} stock={r.stock} title={r.title} />
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/admin/livres/${r.id}`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-sm font-semibold hover:bg-sand"
                    >
                      <Pencil aria-hidden className="size-4" /> Modifier
                    </Link>
                    <BookRowActions id={r.id} title={r.title} active={r.active} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
