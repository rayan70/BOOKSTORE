import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail, MapPin, MessageCircle, Phone, Store, Truck, Wallet } from "lucide-react";
import { adminCustomerOrders, adminGetOrder } from "@/lib/server/orders";
import { STATUS_INFO, statusLabel } from "@/lib/order-status";
import { formatPrice } from "@/lib/format";
import { formatDateTime } from "@/lib/format-date";
import { DELIVERY_METHODS, PAYMENT_METHODS } from "@/lib/store-config";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { OrderStatusPanel } from "@/components/admin/OrderStatusPanel";
import { saveAdminNote } from "../actions";

export const metadata: Metadata = { title: "Commande" };

export default async function OrderDetailPage(props: PageProps<"/admin/commandes/[id]">) {
  const { id } = await props.params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId)) notFound();
  const order = await adminGetOrder(orderId);
  if (!order) notFound();

  // Every order placed with the same phone number: the client's history.
  const history = (await adminCustomerOrders(order.phone)).filter((o) => o.id !== order.id);
  const historyTotal = history.reduce((sum, o) => sum + o.totalMillimes, 0);

  const delivery = DELIVERY_METHODS.find((d) => d.id === order.deliveryMethod);
  const payment = PAYMENT_METHODS.find((p) => p.id === order.paymentMethod);
  const count = order.items.reduce((n, i) => n + i.quantity, 0);
  const phoneDisplay = order.phone.replace(/(\d{2})(\d{3})(\d{3})/, "$1 $2 $3");
  const card = "rounded-2xl border border-line bg-card p-5 sm:p-6";

  return (
    <div className="admin-page">
      <Link href="/admin" className="text-sm font-semibold text-ink-muted hover:text-ink">← Commandes</Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="tabular text-2xl font-bold sm:text-3xl">{order.reference}</h1>
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ring-1 ring-inset ${STATUS_INFO[order.status].badge}`}>
          {statusLabel(order.status, order.deliveryMethod)}
        </span>
      </div>
      <p className="mt-1 text-ink-muted">Passée le {formatDateTime(order.createdAt)} · {count} livre{count > 1 ? "s" : ""}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <section aria-labelledby="client-title" className={card}>
            <h2 id="client-title" className="font-heading text-lg font-semibold">Client</h2>
            <p className="mt-2 text-lg font-semibold">{order.customerName}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={`tel:+216${order.phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-white hover:bg-ink/90">
                <Phone aria-hidden className="size-4" /> <span className="tabular">{phoneDisplay}</span>
              </a>
              <a href={`https://wa.me/216${order.phone}`} target="_blank" rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold hover:bg-sand">
                <MessageCircle aria-hidden className="size-4 text-success" /> WhatsApp
              </a>
              {order.email && (
                <a href={`mailto:${order.email}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold hover:bg-sand">
                  <Mail aria-hidden className="size-4" /> {order.email}
                </a>
              )}
            </div>
          </section>

          <section aria-labelledby="history-title" className={card}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="history-title" className="font-heading text-lg font-semibold">Historique du client</h2>
              <span className="text-sm text-ink-muted">
                {history.length === 0
                  ? "Première commande"
                  : `${history.length} autre${history.length > 1 ? "s" : ""} commande${history.length > 1 ? "s" : ""} · ${formatPrice(historyTotal / 1000)}`}
              </span>
            </div>
            {history.length === 0 ? (
              <p className="mt-2 text-sm text-ink-muted">
                Aucune autre commande avec ce numéro ({phoneDisplay}). Les prochaines apparaîtront ici.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {history.map((o) => (
                  <li key={o.id}>
                    <Link
                      href={`/admin/commandes/${o.id}`}
                      className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm hover:text-brand"
                    >
                      <span className="tabular font-heading font-bold">{o.reference}</span>
                      <span className="text-ink-muted">{formatDateTime(o.createdAt)}</span>
                      <span className="text-ink-muted">
                        {o.itemCount} livre{o.itemCount > 1 ? "s" : ""}
                      </span>
                      <span className="tabular ml-auto font-semibold">{formatPrice(o.totalMillimes / 1000)}</span>
                      <OrderStatusBadge status={o.status} deliveryMethod={o.deliveryMethod} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="delivery-title" className={card}>
            <h2 id="delivery-title" className="font-heading text-lg font-semibold">Livraison et paiement</h2>
            <ul className="mt-3 space-y-3">
              <li className="flex gap-3">
                {order.deliveryMethod === "retrait" ? <Store aria-hidden className="mt-0.5 size-5 text-brand" /> : <Truck aria-hidden className="mt-0.5 size-5 text-brand" />}
                <span>
                  <span className="block font-semibold">{delivery?.label ?? order.deliveryMethod}</span>
                  {order.address && (
                    <span className="mt-0.5 flex gap-1.5 text-ink-muted">
                      <MapPin aria-hidden className="mt-1 size-4 shrink-0" />
                      <span>{order.address}, {order.city} — {order.governorate}</span>
                    </span>
                  )}
                </span>
              </li>
              <li className="flex gap-3">
                <Wallet aria-hidden className="mt-0.5 size-5 text-brand" />
                <span className="font-semibold">{payment?.label ?? order.paymentMethod}</span>
              </li>
            </ul>
            {order.note && (
              <div className="mt-4 rounded-xl bg-brand-soft/50 px-4 py-3">
                <p className="text-sm font-semibold text-brand-strong">Remarque du client</p>
                <p className="mt-0.5 whitespace-pre-line">{order.note}</p>
              </div>
            )}
          </section>

          <section aria-labelledby="items-title" className={card}>
            <h2 id="items-title" className="font-heading text-lg font-semibold">Livres commandés</h2>
            <ul className="mt-3 divide-y divide-line">
              {order.items.map((it) => (
                <li key={it.id} className="flex items-start justify-between gap-4 py-3">
                  <span className="min-w-0">
                    {it.bookId ? (
                      <Link href={`/admin/livres/${it.bookId}`} className="font-semibold hover:text-brand">{it.title}</Link>
                    ) : (
                      <span className="font-semibold">{it.title} <span className="text-sm font-normal text-ink-muted">(livre supprimé)</span></span>
                    )}
                    <span className="tabular block text-sm text-ink-muted">
                      {it.quantity} × {formatPrice(it.unitPriceMillimes / 1000)}
                    </span>
                  </span>
                  <span className="tabular shrink-0 font-semibold">{formatPrice((it.unitPriceMillimes * it.quantity) / 1000)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-2 space-y-1.5 border-t border-line pt-4">
              <div className="flex justify-between"><dt className="text-ink-muted">Sous-total</dt><dd className="tabular">{formatPrice(order.subtotalMillimes / 1000)}</dd></div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">Livraison</dt>
                <dd className="tabular">{order.deliveryFeeMillimes ? formatPrice(order.deliveryFeeMillimes / 1000) : "Gratuite"}</dd>
              </div>
              <div className="flex items-baseline justify-between pt-2">
                <dt className="font-heading font-semibold">Total à encaisser</dt>
                <dd className="tabular font-heading text-2xl font-bold">{formatPrice(order.totalMillimes / 1000)}</dd>
              </div>
            </dl>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-20 lg:h-fit">
          <OrderStatusPanel orderId={order.id} status={order.status} deliveryMethod={order.deliveryMethod} />

          <section aria-labelledby="note-title" className={card}>
            <h2 id="note-title" className="font-heading text-lg font-semibold">Note interne</h2>
            <p className="text-sm text-ink-muted">Visible uniquement par l&apos;équipe.</p>
            <form action={saveAdminNote.bind(null, order.id)} className="mt-3 space-y-3">
              <label htmlFor="adminNote" className="sr-only">Note interne</label>
              <textarea id="adminNote" name="adminNote" rows={4} defaultValue={order.adminNote ?? ""}
                placeholder="Ex. client rappelé, livraison prévue jeudi…"
                className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-[15px] focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
              <button type="submit" className="min-h-10 w-full cursor-pointer rounded-full border border-line bg-white text-sm font-semibold hover:bg-sand">
                Enregistrer la note
              </button>
            </form>
          </section>
        </aside>
      </div>
    </div>
  );
}
