import Link from "next/link";
import { ChevronRight, Store, Truck } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { formatDateTime } from "@/lib/format-date";
import { DELIVERY_METHODS } from "@/lib/store-config";
import type { OrderWithItems } from "@/lib/server/orders";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { OrderTimeline } from "./OrderTimeline";

/** One order in the customer's history: what was bought, where it stands, what it cost. */
export function OrderCard({ order }: { order: OrderWithItems }) {
  const count = order.items.reduce((n, item) => n + item.quantity, 0);
  const delivery = DELIVERY_METHODS.find((d) => d.id === order.deliveryMethod);
  const href = `/mes-commandes/${order.reference}`;

  return (
    <article className="rounded-2xl border border-line bg-card p-5 shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-lift)]">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="tabular font-heading text-lg font-bold">
            <Link href={href} className="hover:text-brand">
              {order.reference}
            </Link>
          </h2>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted">
            <span>{formatDateTime(order.createdAt)}</span>
            <span aria-hidden>·</span>
            <span className="tabular">
              {count} livre{count > 1 ? "s" : ""}
            </span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1">
              {delivery?.id === "retrait" ? <Store aria-hidden className="size-4" /> : <Truck aria-hidden className="size-4" />}
              {delivery?.label ?? order.deliveryMethod}
            </span>
          </p>
        </div>
        <OrderStatusBadge status={order.status} deliveryMethod={order.deliveryMethod} />
      </header>

      <div className="mt-4">
        <OrderTimeline status={order.status} deliveryMethod={order.deliveryMethod} />
      </div>

      <details className="group mt-4 rounded-xl bg-sand/60 px-4 py-2">
        <summary className="flex min-h-9 cursor-pointer list-none items-center justify-between text-sm font-semibold text-ink-muted transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
          Détail des livres
          <ChevronRight aria-hidden className="size-4 transition-transform group-open:rotate-90" />
        </summary>
        <ul className="mt-1 divide-y divide-line/80 pb-1">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-3 py-2 text-sm">
              <span className="min-w-0">
                <span className="tabular font-semibold">{item.quantity} ×</span> {item.title}
              </span>
              <span className="tabular shrink-0 font-semibold">
                {formatPrice((item.unitPriceMillimes * item.quantity) / 1000)}
              </span>
            </li>
          ))}
        </ul>
      </details>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <p className="text-sm">
          <span className="text-ink-muted">Total · </span>
          <span className="tabular font-heading text-lg font-bold">{formatPrice(order.totalMillimes / 1000)}</span>
          {order.deliveryFeeMillimes === 0 && <span className="ml-2 text-xs font-semibold text-success">livraison offerte</span>}
        </p>
        <Link
          href={href}
          className="inline-flex min-h-10 items-center gap-1 rounded-full border border-line bg-white px-4 text-sm font-semibold transition-colors hover:border-ink/30 hover:bg-sand"
        >
          Suivre ma commande <ChevronRight aria-hidden className="size-4" />
        </Link>
      </div>
    </article>
  );
}
