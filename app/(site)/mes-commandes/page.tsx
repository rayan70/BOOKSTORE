import type { Metadata } from "next";
import Link from "next/link";
import { PackageSearch, ReceiptText, UserRoundCog } from "lucide-react";
import { formatPhone, getCustomerPhone } from "@/lib/server/customer";
import { customerListOrders } from "@/lib/server/orders";
import { STORE } from "@/lib/store-config";
import { OrderCard } from "@/components/orders/OrderCard";
import { ButtonLink } from "@/components/ui/Button";
import { LookupForm } from "./LookupForm";
import { signOut } from "./actions";

export const metadata: Metadata = {
  title: "Mes commandes",
  description: "Retrouvez l'historique et le suivi de vos commandes à la Librairie Arij.",
  robots: { index: false },
};

const OPEN_STATUSES = ["nouvelle", "confirmee", "expediee"];

export default async function MyOrdersPage() {
  const phone = await getCustomerPhone();

  /* ---------- Nobody signed in: ask for a phone + one reference ---------- */
  if (!phone) {
    return (
      <div className="container-page py-10 sm:py-14">
        <div className="mx-auto max-w-lg">
          <span className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand-strong">
            <PackageSearch aria-hidden className="size-6" />
          </span>
          <h1 className="mt-5 text-3xl font-bold sm:text-4xl">Mes commandes</h1>
          <p className="mt-2 text-ink-muted">
            Pas de compte à créer : votre numéro de téléphone et la référence d&apos;une de vos commandes suffisent.
          </p>

          <div className="mt-6 rounded-2xl border border-line bg-card p-5 shadow-[var(--shadow-card)] sm:p-6">
            <LookupForm />
          </div>

          <div className="mt-6 rounded-2xl bg-sand p-5 text-sm">
            <p className="font-heading font-semibold">Où trouver ma référence ?</p>
            <ul className="mt-2 space-y-1.5 text-ink-muted">
              <li>• Elle s&apos;affiche juste après avoir passé la commande (par ex. ARJ-K3M9QA).</li>
              <li>• Nous la rappelons au téléphone quand nous confirmons la commande.</li>
              <li>
                • Un doute ? Appelez la librairie au{" "}
                <a href={STORE.phoneHref} className="font-semibold text-brand-strong underline underline-offset-2">
                  {STORE.phone}
                </a>
                .
              </li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- Signed in: the full history ---------- */
  const orders = await customerListOrders(phone);
  const open = orders.filter((o) => OPEN_STATUSES.includes(o.status)).length;

  return (
    <div className="container-page py-8 sm:py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">Mes commandes</h1>
          <p className="mt-1 text-ink-muted">
            Numéro <strong className="tabular text-ink">{formatPhone(phone)}</strong> ·{" "}
            {orders.length === 0
              ? "aucune commande"
              : `${orders.length} commande${orders.length > 1 ? "s" : ""}${open > 0 ? `, ${open} en cours` : ""}`}
          </p>
        </div>
        <form action={signOut}>
          <button
            type="submit"
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold transition-colors hover:border-ink/30 hover:bg-sand"
          >
            <UserRoundCog aria-hidden className="size-4" /> Changer de numéro
          </button>
        </form>
      </div>

      {orders.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-line bg-card px-6 py-16 text-center">
          <ReceiptText aria-hidden className="size-10 text-ink-muted" />
          <p className="mt-3 font-heading font-semibold">Aucune commande pour ce numéro</p>
          <p className="mt-1 max-w-sm text-ink-muted">
            Vos prochaines commandes apparaîtront ici, avec leur statut et leur contenu.
          </p>
          <ButtonLink href="/#trouver" className="mt-6">
            Trouver mes livres
          </ButtonLink>
        </div>
      ) : (
        <>
          <ul className="mt-6 grid gap-4 lg:grid-cols-2">
            {orders.map((order) => (
              <li key={order.id}>
                <OrderCard order={order} />
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-ink-muted">
            Un statut vous semble bloqué ?{" "}
            <a href={STORE.phoneHref} className="font-semibold text-brand-strong underline underline-offset-2">
              Appelez la librairie
            </a>{" "}
            ou{" "}
            <Link href="/#trouver" className="font-semibold text-brand-strong underline underline-offset-2">
              préparez une nouvelle commande
            </Link>
            .
          </p>
        </>
      )}
    </div>
  );
}
