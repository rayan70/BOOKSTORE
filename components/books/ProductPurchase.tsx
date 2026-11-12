"use client";

import { useState } from "react";
import Link from "next/link";
import type { Book } from "@/lib/types";
import { useCart } from "@/lib/cart-store";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { AddToCartButton } from "./AddToCartButton";

export function ProductPurchase({ book }: { book: Book }) {
  const [qty, setQty] = useState(1);
  const { items } = useCart();
  const inCart = items.find((i) => i.bookId === book.id)?.quantity ?? 0;
  const unavailable = book.availability === "out_of_stock";

  return (
    <div className="mt-6">
      {!unavailable && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <QuantityStepper value={qty} onChange={setQty} label={book.title} />
          <div className="sm:w-64">
            <AddToCartButton book={book} quantity={qty} size="lg" full label="Ajouter au panier" />
          </div>
        </div>
      )}
      {unavailable && (
        <p className="rounded-xl bg-sand px-4 py-3 text-ink-muted">
          Ce livre est momentanément épuisé. Contactez-nous pour connaître la date de réapprovisionnement.
        </p>
      )}
      {inCart > 0 && (
        <p className="mt-3 text-sm text-ink-muted">
          Déjà {inCart} dans votre panier ·{" "}
          <Link href="/panier" className="font-semibold text-brand underline underline-offset-2 hover:text-brand-strong">
            Voir le panier
          </Link>
        </p>
      )}
    </div>
  );
}
