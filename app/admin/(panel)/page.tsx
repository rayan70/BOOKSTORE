import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownRight, BellDot, BookOpenCheck, ChevronRight, ClipboardCheck, Inbox, PackageCheck, Truck } from "lucide-react";
import { BookCover } from "@/components/books/BookCover";
import { ILLUSTRATION_TRIO } from "@/lib/illustration";
import { ORDER_STATUSES, type OrderStatus } from "@/db/schema";
import { adminCountOrdersByStatus, adminListOrders } from "@/lib/server/orders";
import { STATUS_INFO, statusLabel } from "@/lib/order-status";
import { formatPrice } from "@/lib/format";
import { formatDateTime } from "@/lib/format-date";

export const metadata: Metadata = { title: "Commandes" };

export default async function AdminOrdersPage(props: PageProps<"/admin">) {
  const sp = await props.searchParams;
  const raw = typeof sp.statut === "string" ? sp.statut : "";
  const status = (ORDER_STATUSES as readonly string[]).includes(raw) ? (raw as OrderStatus) : undefined;

  const [list, counts] = await Promise.all([adminListOrders(status), adminCountOrdersByStatus()]);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const toProcess = counts.nouvelle + counts.confirmee;

  const tabs: { id?: OrderStatus; label: string; count: number }[] = [
    { label: "Toutes", count: total },
    ...ORDER_STATUSES.map((s) => ({ id: s, label: STATUS_INFO[s].label, count: counts[s] })),
  ];

  return (
    <div className="admin-page">
      {/* Same navy band, blurred brand/teal lights and 3D covers as the shop */}
      <section
        className="admin-welcome relative isolate mb-7 overflow-hidden rounded-3xl px-6 py-7 text-white sm:px-8 sm:py-8 lg:px-10"
        aria-labelledby="orders-title"
      >
        <div aria-hidden className="absolute -right-20 -top-24 -z-10 size-72 rounded-full bg-brand/40 blur-3xl" />
        <div aria-hidden className="absolute -bottom-24 left-10 -z-10 size-60 rounded-full bg-teal-500/20 blur-3xl" />
        <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-accent">
              <BookOpenCheck aria-hidden className="size-4" /> Le carnet de la librairie
            </p>
            <h1 id="orders-title" className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              Les histoires commencent avec une commande.
            </h1>
            <p className="mt-2 max-w-md text-white/80">
              Retrouvez les nouvelles commandes et accompagnez chaque livre jusqu’à son lecteur.
            </p>
            <Link
              href="#liste-commandes"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-ink shadow-sm transition-colors hover:bg-brand-soft"
            >
              Voir les commandes <ArrowDownRight aria-hidden className="size-4" />
            </Link>
          </div>
          <div aria-hidden className="relative mx-auto hidden h-40 w-64 md:block">
            <div className="absolute bottom-0 left-0 w-[34%] -rotate-6"><BookCover book={ILLUSTRATION_TRIO[0]} size="sm" interactive={false} /></div>
            <div className="absolute bottom-3 left-[30%] z-10 w-[38%]"><BookCover book={ILLUSTRATION_TRIO[1]} size="sm" interactive={false} /></div>
            <div className="absolute bottom-0 right-0 w-[34%] rotate-6"><BookCover book={ILLUSTRATION_TRIO[2]} size="sm" interactive={false} /></div>
          </div>
        </div>
      </section>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {[
          { label: "Nouvelles", value: counts.nouvelle, icon: BellDot, href: "/admin?statut=nouvelle", tone: "text-brand-strong", chip: "bg-brand-soft text-brand-strong" },
          { label: "Confirmées", value: counts.confirmee, icon: ClipboardCheck, href: "/admin?statut=confirmee", tone: "text-ink", chip: "bg-blue-50 text-blue-800" },
          { label: "En livraison", value: counts.expediee, icon: Truck, href: "/admin?statut=expediee", tone: "text-ink", chip: "bg-violet-50 text-violet-800" },
          { label: "Livrées", value: counts.livree, icon: PackageCheck, href: "/admin?statut=livree", tone: "text-success", chip: "bg-green-50 text-success" },
        ].map(({ label, value, icon: Icon, href, tone, chip }) => (
          <li key={label}>
            <Link
              href={href}
              aria-label={`${label} : ${value} — voir la liste`}
              className="admin-stat admin-card flex h-full items-center gap-3 rounded-2xl border px-4 py-4 hover:border-ink/20 sm:px-5"
            >
              <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-xl ${chip}`}>
                <Icon className="size-5" />
              </span>
              <span className="leading-tight">
                <span className="block text-sm text-ink-muted">{label}</span>
                <span className={`tabular block font-heading text-2xl font-bold ${tone}`}>{value}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-wrap items-end justify-between gap-3" id="liste-commandes">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand">À votre attention</p>
          <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Le courrier du jour</h2>
        </div>
        <span className="text-sm font-semibold text-ink-muted">{toProcess} à traiter</span>
      </div>

      <nav aria-label="Filtrer par statut" className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <Link
            key={t.label}
            href={t.id ? `/admin?statut=${t.id}` : "/admin"}
            aria-current={status === t.id ? "page" : undefined}
            className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink-muted hover:text-ink aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-white"
          >
            {t.label}
            <span className="tabular rounded-full bg-black/5 px-1.5 text-xs">{t.count}</span>
          </Link>
        ))}
      </nav>

      {list.length === 0 ? (
        <div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-line bg-card px-6 py-16 text-center">
          <Inbox aria-hidden className="size-10 text-ink-muted" />
          <p className="mt-3 font-heading font-semibold">
            {status ? `Aucune commande « ${STATUS_INFO[status].label} »` : "Aucune commande pour l'instant"}
          </p>
          <p className="mt-1 text-ink-muted">Les commandes passées sur la boutique apparaissent ici.</p>
        </div>
      ) : (
        <div className="admin-card mt-5 overflow-hidden rounded-2xl border">
          {/* table header (desktop) */}
          <div className="hidden grid-cols-[8rem_1fr_9rem_7rem_8rem_2rem] gap-4 border-b border-line bg-sand/60 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-ink-muted md:grid">
            <span>Référence</span>
            <span>Client</span>
            <span>Date</span>
            <span className="text-right">Total</span>
            <span>Statut</span>
            <span />
          </div>
          <ul className="divide-y divide-line">
            {list.map((o) => (
              <li key={o.id}>
                <Link
                  href={`/admin/commandes/${o.id}`}
                  className={`grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-3.5 transition-colors hover:bg-sand/50 md:grid-cols-[8rem_1fr_9rem_7rem_8rem_2rem] ${o.status === "nouvelle" ? "bg-orange-50/40" : ""}`}
                >
                  <span className="tabular font-heading font-bold">{o.reference}</span>
                  <span className={`order-last col-span-2 justify-self-start rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset md:order-none md:col-span-1 md:hidden ${STATUS_INFO[o.status].badge}`}>
                    {statusLabel(o.status, o.deliveryMethod)}
                  </span>
                  <span className="min-w-0 truncate">
                    <span className="font-semibold">{o.customerName}</span>
                    <span className="text-ink-muted"> · {o.itemCount} livre{o.itemCount > 1 ? "s" : ""}</span>
                    <span className="block text-sm text-ink-muted">
                      {o.deliveryMethod === "retrait" ? "Retrait en librairie" : o.governorate}
                    </span>
                  </span>
                  <span className="text-sm text-ink-muted">{formatDateTime(o.createdAt)}</span>
                  <span className="tabular font-semibold md:text-right">{formatPrice(o.totalMillimes / 1000)}</span>
                  <span className={`hidden justify-self-start rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset md:inline-block ${STATUS_INFO[o.status].badge}`}>
                    {statusLabel(o.status, o.deliveryMethod)}
                  </span>
                  <ChevronRight aria-hidden className="hidden size-5 text-ink-muted md:block" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
