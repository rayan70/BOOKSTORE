"use client";

import { useState, useTransition } from "react";
import { Check, Loader2 } from "lucide-react";
import { updateStock } from "@/app/admin/(panel)/livres/actions";
import { LOW_STOCK_THRESHOLD } from "@/lib/types";

/** Inline stock editor: type the new quantity and press Enter or the check button. */
export function StockForm({ id, stock, title }: { id: string; stock: number; title: string }) {
  const [value, setValue] = useState(String(stock));
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  const dirty = value !== String(stock);
  const tone = stock === 0 ? "text-danger" : stock <= LOW_STOCK_THRESHOLD ? "text-amber-700" : "text-success";

  return (
    <form
      action={(fd) =>
        start(async () => {
          await updateStock(id, fd);
          setSaved(true);
          setTimeout(() => setSaved(false), 1500);
        })
      }
      className="flex items-center gap-1.5"
    >
      <label htmlFor={`stock-${id}`} className={`text-sm font-semibold ${tone}`}>
        Stock
      </label>
      <input
        id={`stock-${id}`}
        name="stock"
        type="number"
        inputMode="numeric"
        min={0}
        max={100000}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-label={`Stock de ${title}`}
        className="tabular h-10 w-20 rounded-lg border border-line bg-white px-2 text-right font-semibold focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
      />
      <button
        type="submit"
        disabled={!dirty || pending}
        aria-label="Enregistrer le stock"
        className="grid size-10 cursor-pointer place-items-center rounded-lg bg-ink text-white transition-opacity hover:bg-ink/90 disabled:cursor-default disabled:opacity-25"
      >
        {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Check aria-hidden className="size-4" />}
      </button>
      <span className="sr-only" aria-live="polite">{saved ? "Stock enregistré" : ""}</span>
      {saved && <span aria-hidden className="text-xs font-semibold text-success">OK</span>}
    </form>
  );
}
