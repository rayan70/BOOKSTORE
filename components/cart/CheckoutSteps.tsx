import Link from "next/link";
import { Check } from "lucide-react";

const STEPS = [
  { label: "Panier", href: "/panier" },
  { label: "Coordonnées", href: "/commande" },
  { label: "Confirmation" },
];

/** Progress for the purchase: 1 Panier → 2 Coordonnées → 3 Confirmation. */
export function CheckoutSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <nav aria-label="Étapes de la commande" className="mb-6">
      <ol className="flex items-center gap-2 sm:gap-3">
        {STEPS.map((s, i) => {
          const n = i + 1;
          const done = n < current;
          const active = n === current;
          const bubble = (
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                done ? "bg-success text-white" : active ? "bg-brand text-white shadow-sm" : "bg-white text-ink-muted ring-1 ring-line"
              }`}
            >
              {done ? <Check aria-hidden className="size-4" /> : n}
            </span>
          );
          return (
            <li key={s.label} className="flex flex-1 items-center gap-2 sm:gap-3 last:flex-none">
              {done && s.href ? (
                <Link href={s.href} className="flex items-center gap-2 rounded-full pr-2 font-semibold text-ink hover:text-brand">
                  {bubble}
                  <span className="hidden text-sm sm:inline">{s.label}</span>
                  <span className="sr-only">(étape terminée)</span>
                </Link>
              ) : (
                <span aria-current={active ? "step" : undefined} className={`flex items-center gap-2 ${active ? "font-semibold text-ink" : "text-ink-muted"}`}>
                  {bubble}
                  <span className={`text-sm ${active ? "" : "hidden sm:inline"}`}>{s.label}</span>
                </span>
              )}
              {n < STEPS.length && <span aria-hidden className={`h-0.5 flex-1 rounded-full ${done ? "bg-success" : "bg-line"}`} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
