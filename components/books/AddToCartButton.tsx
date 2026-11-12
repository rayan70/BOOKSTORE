"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import { cart } from "@/lib/cart-store";
import type { Book } from "@/lib/types";
import { buttonClass } from "@/components/ui/Button";
import { coverColors } from "@/lib/cover-style";
import { announceCartAdd } from "@/lib/cart-events";

type Props = { book: Book; quantity?: number; size?: "md" | "lg"; full?: boolean; label?: string };

export function AddToCartButton({ book, quantity = 1, size = "md", full = false, label = "Ajouter" }: Props) {
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const unavailable = book.availability === "out_of_stock";

  return (
    <button
      type="button"
      disabled={unavailable}
      onClick={(e) => {
        cart.add(book.id, quantity);
        const r = e.currentTarget.getBoundingClientRect();
        const c = coverColors(book.subject);
        announceCartAdd({ from: { x: r.left, y: r.top, width: r.width, height: r.height }, bg: c.bg, band: c.band });
        setAdded(true);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setAdded(false), 1800);
      }}
      className={buttonClass(added ? "secondary" : "primary", size, full ? "w-full" : "")}
      aria-label={unavailable ? `${book.title} — épuisé` : `Ajouter ${book.title} au panier`}
    >
      {unavailable ? (
        "Épuisé"
      ) : added ? (
        <>
          <Check aria-hidden className="size-4 text-success" /> Ajouté
        </>
      ) : (
        <>
          <ShoppingCart aria-hidden className="size-4" /> {label}
        </>
      )}
      <span className="sr-only" aria-live="polite">
        {added ? "Livre ajouté au panier" : ""}
      </span>
    </button>
  );
}
