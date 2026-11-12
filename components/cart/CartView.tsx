"use client";

import Link from "next/link";
import { ArrowRight, ShoppingCart, Trash2 } from "lucide-react";
import { cart, useCart } from "@/lib/cart-store";
import { getYear, subjectLabel } from "@/lib/curriculum";
import { formatPrice } from "@/lib/format";
import { DELIVERY_METHODS } from "@/lib/store-config";
import { BookCover } from "@/components/books/BookCover";
import { BookFan } from "@/components/books/BookFan";
import { ILLUSTRATION_TRIO } from "@/lib/illustration";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { ButtonLink } from "@/components/ui/Button";

export function CartView() {
  const { items, count, subtotal } = useCart();
  const home = DELIVERY_METHODS.find((d) => d.freeFrom != null);

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
        <div className="group relative w-full">
          <div aria-hidden className="absolute inset-x-10 bottom-1 h-4 rounded-full bg-ink/10 blur-md" />
          <BookFan books={ILLUSTRATION_TRIO} className="mx-auto h-32 w-52" />
          <span className="absolute -right-1 top-0 grid size-11 place-items-center rounded-full bg-brand-soft text-brand-strong shadow-sm sm:right-6">
            <ShoppingCart aria-hidden className="size-5" />
          </span>
        </div>
        <h2 className="mt-6 text-xl font-bold">Votre panier est vide</h2>
        <p className="mt-2 text-ink-muted">Trouvez les livres de votre année scolaire en quelques clics.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/#trouver">Trouver mes livres</ButtonLink>
          <ButtonLink href="/livres" variant="secondary">Voir le catalogue</ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <section aria-label="Articles du panier">
        <ul className="divide-y divide-line rounded-2xl border border-line bg-card">
          {items.map(({ book, quantity, lineTotal }) => (
            <li key={book.id} className="flex gap-4 p-4 sm:p-5">
              <Link href={`/livres/${book.slug}`} className="w-16 shrink-0 sm:w-20" tabIndex={-1} aria-hidden>
                <BookCover book={book} size="sm" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h3 className="font-heading font-semibold leading-snug">
                    <Link href={`/livres/${book.slug}`} className="hover:text-brand">{book.title}</Link>
                  </h3>
                  <p className="mt-0.5 text-sm text-ink-muted">
                    {getYear(book.yearId)?.label} · {subjectLabel(book.subject)}
                  </p>
                  <p className="tabular mt-1 text-sm text-ink-muted">{formatPrice(book.price)} l&apos;unité</p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <p className="tabular font-heading text-lg font-bold">{formatPrice(lineTotal)}</p>
                  <div className="flex items-center gap-1">
                    <QuantityStepper
                      value={quantity}
                      max={cart.MAX_QTY}
                      onChange={(v) => cart.setQuantity(book.id, v)}
                      label={book.title}
                    />
                    <button
                      type="button"
                      onClick={() => cart.remove(book.id)}
                      className="grid size-11 cursor-pointer place-items-center rounded-full text-ink-muted transition-colors hover:bg-red-50 hover:text-danger"
                      aria-label={`Retirer ${book.title} du panier`}
                    >
                      <Trash2 aria-hidden className="size-5" />
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <Link href="/livres" className="mt-4 inline-flex min-h-11 items-center font-semibold text-brand hover:text-brand-strong">
          ← Continuer mes achats
        </Link>
      </section>

      <aside aria-labelledby="summary-title" className="h-fit rounded-2xl border border-line bg-card p-5 shadow-sm lg:sticky lg:top-24">
        <h2 id="summary-title" className="font-heading text-lg font-semibold">Récapitulatif</h2>
        <dl className="mt-4 space-y-2">
          <div className="flex justify-between">
            <dt className="text-ink-muted">{count} article{count > 1 ? "s" : ""}</dt>
            <dd className="tabular font-semibold">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-muted">Livraison</dt>
            <dd className="text-sm text-ink-muted">Calculée à l&apos;étape suivante</dd>
          </div>
        </dl>
        <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
          <span className="font-heading font-semibold">Total</span>
          <span className="tabular font-heading text-2xl font-bold" aria-live="polite">{formatPrice(subtotal)}</span>
        </div>
        {home?.freeFrom != null && (
          <p className="mt-3 rounded-xl bg-brand-soft/60 px-3 py-2 text-sm text-brand-strong">
            {subtotal >= home.freeFrom
              ? "Livraison à domicile offerte pour cette commande."
              : `Plus que ${formatPrice(home.freeFrom - subtotal)} pour la livraison offerte.`}
          </p>
        )}
        <ButtonLink href="/commande" size="lg" className="mt-5 w-full">
          Passer la commande <ArrowRight aria-hidden className="size-5" />
        </ButtonLink>
      </aside>
    </div>
  );
}
