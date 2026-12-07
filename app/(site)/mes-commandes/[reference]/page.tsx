import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, MapPin, Phone, Store, Truck, Wallet } from "lucide-react";
import { formatPhone, getCustomerPhone } from "@/lib/server/customer";
import { customerGetOrder } from "@/lib/server/orders";
import { formatPrice } from "@/lib/format";
import { formatDateTime } from "@/lib/format-date";
import { DELIVERY_METHODS, PAYMENT_METHODS, STORE } from "@/lib/store-config";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { OrderTimeline } from "@/components/orders/OrderTimeline";

export const metadata: Metadata = { title: "Suivi de commande", robots: { index: false } };

const card = "rounded-2xl border border-line bg-card p-5 shadow-[var(--shadow-card)] sm:p-6";

export default async function OrderTrackingPage({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  const phone = await getCustomerPhone();
  if (!phone) redirect("/mes-commandes");

  const order = await customerGetOrder(phone, reference);
  // Unknown reference, or one that belongs to another phone number: same answer.
  if (!order) notFound();

  const delivery = DELIVERY_METHODS.find((d) => d.id === order.deliveryMethod);
  const payment = PAYMENT_METHODS.find((p) => p.id === order.paymentMethod);
  const count = order.items.reduce((n, item) => n + item.quantity, 0);

  return (
    <div className="container-page py-8 sm:py-10">
      <Link href="/mes-commandes" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-ink">
        <ArrowLeft aria-hidden className="size-4" /> Mes commandes
      </Link>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="tabular text-2xl font-bold sm:text-3xl">{order.reference}</h1>
        <OrderStatusBadge status={order.status} deliveryMethod={order.deliveryMethod} />
      </div>
      <p className="mt-1 text-ink-muted">
        Passée le {formatDateTime(order.createdAt)} · <span className="tabular">{count}</span> livre
        {count > 1 ? "s" : ""} · numéro <span className="tabular">{formatPhone(phone)}</span>
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <section aria-labelledby="suivi-title" className={card}>
            <h2 id="suivi-title" className="font-heading text-lg font-semibold">
              Où en est ma commande ?
            </h2>
            <div className="mt-5">
              <OrderTimeline status={order.status} deliveryMethod={order.deliveryMethod} />
            </div>
            <p className="mt-5 rounded-xl bg-sand px-4 py-3 text-sm text-ink-muted">
              Nous vous appelons au numéro indiqué pour confirmer la commande. Pour un retrait, vous pouvez passer dès
              réception de notre appel.
            </p>
          </section>

          <section aria-labelledby="livres-title" className={card}>
            <h2 id="livres-title" className="font-heading text-lg font-semibold">
              Livres commandés
            </h2>
            <ul className="mt-3 divide-y divide-line">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 py-3">
                  <span className="min-w-0">
                    <span className="font-semibold">{item.title}</span>
                    <span className="tabular block text-sm text-ink-muted">
                      {item.quantity} × {formatPrice(item.unitPriceMillimes / 1000)}
                    </span>
                  </span>
                  <span className="tabular shrink-0 font-semibold">
                    {formatPrice((item.unitPriceMillimes * item.quantity) / 1000)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="mt-2 space-y-1.5 border-t border-line pt-4">
              <div className="flex justify-between">
                <dt className="text-ink-muted">Sous-total</dt>
                <dd className="tabular">{formatPrice(order.subtotalMillimes / 1000)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">Livraison</dt>
                <dd className="tabular">
                  {order.deliveryFeeMillimes ? formatPrice(order.deliveryFeeMillimes / 1000) : "Gratuite"}
                </dd>
              </div>
              <div className="flex items-baseline justify-between pt-2">
                <dt className="font-heading font-semibold">Total</dt>
                <dd className="tabular font-heading text-2xl font-bold">{formatPrice(order.totalMillimes / 1000)}</dd>
              </div>
            </dl>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:h-fit">
          <section aria-labelledby="livraison-title" className={card}>
            <h2 id="livraison-title" className="font-heading text-lg font-semibold">
              Livraison et paiement
            </h2>
            <ul className="mt-3 space-y-3">
              <li className="flex gap-3">
                {order.deliveryMethod === "retrait" ? (
                  <Store aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" />
                ) : (
                  <Truck aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" />
                )}
                <span>
                  <span className="block font-semibold">{delivery?.label ?? order.deliveryMethod}</span>
                  {order.address ? (
                    <span className="mt-0.5 flex gap-1.5 text-ink-muted">
                      <MapPin aria-hidden className="mt-1 size-4 shrink-0" />
                      <span>
                        {order.address}, {order.city} — {order.governorate}
                      </span>
                    </span>
                  ) : (
                    <span className="mt-0.5 block text-ink-muted">{STORE.address}</span>
                  )}
                </span>
              </li>
              <li className="flex gap-3">
                <Wallet aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" />
                <span className="font-semibold">{payment?.label ?? order.paymentMethod}</span>
              </li>
            </ul>
            {order.note && (
              <div className="mt-4 rounded-xl bg-brand-soft/50 px-4 py-3">
                <p className="text-sm font-semibold text-brand-strong">Votre remarque</p>
                <p className="mt-0.5 whitespace-pre-line">{order.note}</p>
              </div>
            )}
          </section>

          <section aria-labelledby="aide-title" className={card}>
            <h2 id="aide-title" className="font-heading text-lg font-semibold">
              Besoin d&apos;aide ?
            </h2>
            <p className="mt-1 text-sm text-ink-muted">Une question sur cette commande ? Appelez-nous en citant la référence.</p>
            <a
              href={STORE.phoneHref}
              className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-white hover:bg-ink/90"
            >
              <Phone aria-hidden className="size-4" /> {STORE.phone}
            </a>
          </section>
        </aside>
      </div>
    </div>
  );
}
