import { Check, XCircle } from "lucide-react";
import type { OrderStatus } from "@/lib/order-status";
import { statusLabel } from "@/lib/order-status";

/** The four steps an order goes through, in order. */
const STEPS: OrderStatus[] = ["nouvelle", "confirmee", "expediee", "livree"];

/**
 * Progress of one order, read-only for the customer.
 * Pickup orders read "Prête au retrait" instead of "Expédiée".
 */
export function OrderTimeline({ status, deliveryMethod }: { status: OrderStatus; deliveryMethod: string }) {
  if (status === "annulee") {
    return (
      <p className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2.5 text-sm font-semibold text-slate-700">
        <XCircle aria-hidden className="size-4 shrink-0" />
        Commande annulée. Appelez-nous si vous souhaitez la réactiver.
      </p>
    );
  }

  const current = STEPS.indexOf(status);

  return (
    <ol className="grid grid-cols-4 gap-1" aria-label="Étapes de la commande">
      {STEPS.map((step, i) => {
        const done = i <= current;
        const isCurrent = i === current;
        const label = statusLabel(step, deliveryMethod);
        return (
          <li key={step} className="relative flex flex-col items-center gap-2 text-center">
            {i > 0 && (
              <span
                aria-hidden
                className={`absolute right-1/2 top-[0.6875rem] h-0.5 w-full ${i <= current ? "bg-brand" : "bg-line"}`}
              />
            )}
            <span
              aria-hidden
              className={`relative z-10 grid size-[1.375rem] place-items-center rounded-full ring-2 ${
                done ? "bg-brand text-white ring-brand" : "bg-card text-transparent ring-line"
              }`}
            >
              <Check className="size-3" strokeWidth={3.5} />
            </span>
            <span
              className={`text-[11px] leading-tight sm:text-xs ${
                isCurrent ? "font-bold text-ink" : done ? "font-semibold text-ink-muted" : "text-ink-muted/70"
              }`}
            >
              {label}
              {isCurrent && <span className="sr-only"> (étape en cours)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
