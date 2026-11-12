"use client";

import { Minus, Plus } from "lucide-react";

type Props = { value: number; onChange: (v: number) => void; max?: number; label: string; min?: number };

export function QuantityStepper({ value, onChange, max = 20, min = 1, label }: Props) {
  const btn =
    "grid size-11 cursor-pointer place-items-center rounded-full text-ink transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white" role="group" aria-label={`Quantité — ${label}`}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Diminuer la quantité">
        <Minus aria-hidden className="size-4" />
      </button>
      <span className="tabular w-8 text-center font-semibold" aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Augmenter la quantité">
        <Plus aria-hidden className="size-4" />
      </button>
    </div>
  );
}
