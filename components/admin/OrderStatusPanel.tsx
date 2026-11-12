"use client";

import { useState, useTransition } from "react";
import { Check, CircleAlert, Loader2 } from "lucide-react";
import { setOrderStatus } from "@/app/admin/(panel)/commandes/actions";
import { ORDER_STATUSES, STATUS_INFO, statusLabel, type OrderStatus } from "@/lib/order-status";

/** Order progress: one button for the next step, plus cancel and a manual status picker. */
export function OrderStatusPanel({ orderId, status, deliveryMethod }: { orderId: number; status: OrderStatus; deliveryMethod: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const next = STATUS_INFO[status].next;
  const steps: OrderStatus[] = ["nouvelle", "confirmee", "expediee", "livree"];
  const currentIndex = steps.indexOf(status);

  const change = (s: OrderStatus, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setError("");
    start(async () => {
      const res = await setOrderStatus(orderId, s);
      if (!res.ok) setError(res.error);
    });
  };

  const nextLabel =
    next && next.status === "expediee" && deliveryMethod === "retrait" ? "Marquer comme prête au retrait" : next?.action;

  return (
    <section aria-labelledby="status-title" className="rounded-2xl border border-line bg-card p-5 sm:p-6">
      <h2 id="status-title" className="font-heading text-lg font-semibold">Suivi</h2>

      <ol className="mt-4 space-y-3">
        {steps.map((s, i) => {
          const done = status !== "annulee" && i <= currentIndex;
          return (
            <li key={s} className="flex items-center gap-3">
              <span
                aria-hidden
                className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                  done ? "bg-success text-white" : "bg-sand text-ink-muted ring-1 ring-line"
                }`}
              >
                {done ? <Check className="size-4" /> : i + 1}
              </span>
              <span className={done ? "font-semibold" : "text-ink-muted"}>
                {statusLabel(s, deliveryMethod)}
                {s === status && <span className="sr-only"> (statut actuel)</span>}
              </span>
            </li>
          );
        })}
      </ol>
      {status === "annulee" && (
        <p className="mt-3 rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">Commande annulée — le stock a été remis.</p>
      )}

      <div className="mt-5 space-y-2">
        {next && (
          <button
            type="button"
            disabled={pending}
            onClick={() => change(next.status)}
            className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand px-5 font-semibold text-white shadow-sm hover:bg-brand-strong disabled:opacity-60"
          >
            {pending && <Loader2 aria-hidden className="size-5 animate-spin" />} {nextLabel}
          </button>
        )}
        {status !== "annulee" && status !== "livree" && (
          <button
            type="button"
            disabled={pending}
            onClick={() => change("annulee", "Annuler cette commande ? Les livres seront remis en stock.")}
            className="min-h-11 w-full cursor-pointer rounded-full border border-line bg-white text-sm font-semibold text-danger hover:border-red-200 hover:bg-red-50 disabled:opacity-60"
          >
            Annuler la commande
          </button>
        )}
      </div>

      <div className="mt-5 border-t border-line pt-4">
        <label htmlFor="status-select" className="mb-1.5 block text-sm font-semibold">Changer le statut manuellement</label>
        <select
          id="status-select"
          value={status}
          disabled={pending}
          onChange={(e) => change(e.target.value as OrderStatus)}
          className="h-11 w-full cursor-pointer rounded-xl border border-line bg-white px-3 focus:border-brand focus:outline-none"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{statusLabel(s, deliveryMethod)}</option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="mt-3 flex items-start gap-1.5 text-sm font-semibold text-danger">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" /> {error}
        </p>
      )}
    </section>
  );
}
