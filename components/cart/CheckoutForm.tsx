"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, CircleAlert, Loader2 } from "lucide-react";
import { cart, useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { DELIVERY_METHODS, GOVERNORATES, PAYMENT_METHODS, STORE, deliveryFee } from "@/lib/store-config";
import { submitOrder } from "@/lib/orders";
import { Button, ButtonLink } from "@/components/ui/Button";
import { BookFan, pickVaried } from "@/components/books/BookFan";
import type { Book } from "@/lib/types";
import { CheckoutSteps } from "./CheckoutSteps";

type Fields = {
  fullName: string;
  phone: string;
  email: string;
  governorate: string;
  city: string;
  address: string;
  note: string;
};
type Errors = Partial<Record<keyof Fields, string>>;

const inputCls = (invalid: boolean) =>
  `h-12 w-full rounded-xl border bg-white px-3.5 text-[15px] text-ink focus:outline-none focus:ring-2 ${
    invalid ? "border-danger focus:ring-danger/20" : "border-line focus:border-brand focus:ring-brand/20"
  }`;

/** Tunisian mobile / landline: 8 digits, optional +216 / 00216 prefix. */
const normalizePhone = (v: string) => v.replace(/[\s.-]/g, "").replace(/^(\+216|00216)/, "");

function validate(f: Fields, needsAddress: boolean): Errors {
  const e: Errors = {};
  if (f.fullName.trim().length < 3) e.fullName = "Indiquez votre nom et prénom.";
  if (!/^[2-9]\d{7}$/.test(normalizePhone(f.phone))) e.phone = "Numéro tunisien à 8 chiffres, par ex. 22 123 456.";
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Adresse e-mail invalide.";
  if (needsAddress) {
    if (!f.governorate) e.governorate = "Choisissez votre gouvernorat.";
    if (f.city.trim().length < 2) e.city = "Indiquez votre ville ou délégation.";
    if (f.address.trim().length < 5) e.address = "Indiquez l'adresse de livraison.";
  }
  return e;
}

function Field({
  id,
  label,
  error,
  hint,
  optional,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label} {optional && <span className="font-normal text-ink-muted">(facultatif)</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1 text-sm text-ink-muted">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-danger">
          <CircleAlert aria-hidden className="size-4 shrink-0" /> {error}
        </p>
      )}
    </div>
  );
}

export function CheckoutForm() {
  const { items, count, subtotal } = useCart();
  const [fields, setFields] = useState<Fields>({ fullName: "", phone: "", email: "", governorate: "", city: "", address: "", note: "" });
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [deliveryId, setDeliveryId] = useState(DELIVERY_METHODS[0].id);
  const delivery = DELIVERY_METHODS.find((d) => d.id === deliveryId)!;
  const payments = PAYMENT_METHODS.filter((p) => !p.onlyFor || p.onlyFor.includes(deliveryId));
  const [paymentId, setPaymentId] = useState(payments[0].id);
  const payment = payments.find((p) => p.id === paymentId) ?? payments[0];
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [serverError, setServerError] = useState("");
  const [reference, setReference] = useState<string | null>(null);
  // Snapshot of the order shown on the confirmation screen (the cart is emptied after ordering).
  const [placed, setPlaced] = useState<{ books: Book[]; count: number; total: number } | null>(null);

  const errors = validate(fields, delivery.needsAddress);
  const show = (k: keyof Fields) => (submitted || touched[k] ? errors[k] : undefined);
  const fee = deliveryFee(delivery, subtotal);
  const total = subtotal + fee;

  const bind = (k: keyof Fields) => ({
    id: `f-${k}`,
    name: k,
    value: fields[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setFields((f) => ({ ...f, [k]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [k]: true })),
    "aria-invalid": !!show(k) || undefined,
    "aria-describedby": show(k) ? `f-${k}-error` : undefined,
  });

  if (reference) {
    return (
      <>
      <CheckoutSteps current={3} />
      <div className="group mx-auto max-w-lg overflow-hidden rounded-3xl border border-line bg-card text-center shadow-[var(--shadow-lift)]">
        <div className="relative isolate bg-gradient-to-b from-brand-soft/70 to-paper px-8 pb-4 pt-8">
          <div aria-hidden className="absolute inset-0 -z-10 opacity-60 [background-image:radial-gradient(var(--color-line)_1px,transparent_1px)] [background-size:22px_22px]" />
          {placed && placed.books.length > 0 && <BookFan books={pickVaried(placed.books)} className="mx-auto h-32 w-52" />}
          <span className="absolute right-6 top-6 grid size-12 place-items-center rounded-full bg-success text-white shadow-md">
            <CheckCircle2 aria-hidden className="size-7" />
          </span>
        </div>
        <div className="px-8 pb-8 pt-4">
          <h2 className="text-2xl font-bold">Merci pour votre commande !</h2>
          <p className="mt-2 text-ink-muted">
            Référence <strong className="tabular text-ink">{reference}</strong>. Nous vous appelons très vite au numéro indiqué
            pour confirmer la commande.
          </p>
          {placed && (
            <p className="tabular mt-3 font-semibold">
              {placed.count} livre{placed.count > 1 ? "s" : ""} · {formatPrice(placed.total)}
            </p>
          )}
          <div className="mt-6 flex flex-col items-stretch justify-center gap-2 sm:flex-row">
            <ButtonLink href="/mes-commandes" size="lg">Voir mes commandes</ButtonLink>
            <ButtonLink href="/" variant="secondary" size="lg">Retour à l&apos;accueil</ButtonLink>
          </div>
          <p className="mt-4 text-sm text-ink-muted">
            Votre historique et le suivi restent accessibles à tout moment depuis « Mes commandes ».
          </p>
        </div>
      </div>
      </>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md py-12 text-center">
        <h2 className="text-xl font-bold">Votre panier est vide</h2>
        <p className="mt-2 text-ink-muted">Ajoutez des livres avant de passer commande.</p>
        <ButtonLink href="/#trouver" className="mt-6">Trouver mes livres</ButtonLink>
      </div>
    );
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    const firstInvalid = (Object.keys(errors) as (keyof Fields)[])[0];
    if (firstInvalid) {
      document.getElementById(`f-${firstInvalid}`)?.focus();
      return;
    }
    setStatus("sending");
    const res = await submitOrder({
      customer: { fullName: fields.fullName.trim(), phone: normalizePhone(fields.phone), email: fields.email || undefined },
      delivery: delivery.needsAddress
        ? { methodId: delivery.id, governorate: fields.governorate, city: fields.city.trim(), address: fields.address.trim() }
        : { methodId: delivery.id },
      paymentMethodId: payment.id,
      note: fields.note || undefined,
      lines: items.map(({ bookId, quantity }) => ({ bookId, quantity })),
    });
    if (res.ok) {
      const phone = normalizePhone(fields.phone);
      // Keeps the reference on the device: /mes-commandes can prefill it.
      try {
        window.localStorage.setItem("arij:lastOrder", JSON.stringify({ reference: res.reference, phone }));
      } catch {
        // Storage disabled (private mode): the confirmation screen still shows the reference.
      }
      setPlaced({ books: items.map((i) => i.book), count, total: res.total });
      cart.clear();
      setReference(res.reference);
      window.scrollTo({ top: 0 });
    } else {
      setStatus("error");
      setServerError(res.error);
    }
  };

  const radioCard =
    "flex min-h-14 cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-4 transition-colors has-[:checked]:border-brand has-[:checked]:bg-brand-soft/40 hover:border-brand/50";

  return (
    <>
    <CheckoutSteps current={2} />
    <form noValidate onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-6">
        <fieldset className="rounded-2xl border border-line bg-card p-5 sm:p-6">
          <legend className="px-1 font-heading text-lg font-semibold">1. Vos coordonnées</legend>
          <div className="mt-2 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field id="f-fullName" label="Nom et prénom" error={show("fullName")}>
                <input {...bind("fullName")} autoComplete="name" className={inputCls(!!show("fullName"))} />
              </Field>
            </div>
            <Field id="f-phone" label="Téléphone" error={show("phone")} hint="Nous vous appelons pour confirmer.">
              <input {...bind("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="22 123 456" className={inputCls(!!show("phone"))} />
            </Field>
            <Field id="f-email" label="E-mail" optional error={show("email")}>
              <input {...bind("email")} type="email" inputMode="email" autoComplete="email" className={inputCls(!!show("email"))} />
            </Field>
          </div>
        </fieldset>

        <fieldset className="rounded-2xl border border-line bg-card p-5 sm:p-6">
          <legend className="px-1 font-heading text-lg font-semibold">2. Livraison</legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {DELIVERY_METHODS.map((d) => (
              <label key={d.id} className={radioCard}>
                <input
                  type="radio"
                  name="delivery"
                  value={d.id}
                  checked={deliveryId === d.id}
                  onChange={() => {
                    setDeliveryId(d.id);
                    const allowed = PAYMENT_METHODS.filter((p) => !p.onlyFor || p.onlyFor.includes(d.id));
                    if (!allowed.some((p) => p.id === paymentId)) setPaymentId(allowed[0].id);
                  }}
                  className="mt-1 size-5 accent-brand"
                />
                <span>
                  <span className="block font-semibold">{d.label}</span>
                  <span className="block text-sm text-ink-muted">{d.description}</span>
                  <span className="tabular mt-1 block text-sm font-semibold text-brand-strong">
                    {deliveryFee(d, subtotal) === 0 ? "Gratuit" : formatPrice(d.fee)}
                    {d.freeFrom != null && deliveryFee(d, subtotal) > 0 && (
                      <span className="font-normal text-ink-muted"> · offerte dès {formatPrice(d.freeFrom)}</span>
                    )}
                  </span>
                </span>
              </label>
            ))}
          </div>

          {delivery.needsAddress ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field id="f-governorate" label="Gouvernorat" error={show("governorate")}>
                <select {...bind("governorate")} className={`${inputCls(!!show("governorate"))} cursor-pointer`}>
                  <option value="">Choisir…</option>
                  {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </Field>
              <Field id="f-city" label="Ville / délégation" error={show("city")}>
                <input {...bind("city")} autoComplete="address-level2" className={inputCls(!!show("city"))} />
              </Field>
              <div className="sm:col-span-2">
                <Field id="f-address" label="Adresse" error={show("address")} hint="Rue, numéro, repère utile pour le livreur.">
                  <input {...bind("address")} autoComplete="street-address" className={inputCls(!!show("address"))} />
                </Field>
              </div>
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-sand px-4 py-3 text-sm">
              À retirer à : <strong>{STORE.address}</strong>
            </p>
          )}
        </fieldset>

        <fieldset className="rounded-2xl border border-line bg-card p-5 sm:p-6">
          <legend className="px-1 font-heading text-lg font-semibold">3. Paiement</legend>
          <div className="mt-2 grid gap-3">
            {payments.map((p) => (
              <label key={p.id} className={radioCard}>
                <input type="radio" name="payment" value={p.id} checked={payment.id === p.id} onChange={() => setPaymentId(p.id)} className="mt-1 size-5 accent-brand" />
                <span>
                  <span className="block font-semibold">{p.label}</span>
                  <span className="block text-sm text-ink-muted">{p.description}</span>
                </span>
              </label>
            ))}
          </div>
          <div className="mt-5">
            <Field id="f-note" label="Remarque pour la librairie" optional>
              <textarea
                {...bind("note")}
                rows={3}
                className="w-full rounded-xl border border-line bg-white px-3.5 py-3 text-[15px] focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
            </Field>
          </div>
        </fieldset>
      </div>

      <aside aria-labelledby="order-summary" className="h-fit rounded-2xl border border-line bg-card p-5 shadow-sm lg:sticky lg:top-24">
        <h2 id="order-summary" className="font-heading text-lg font-semibold">Votre commande</h2>
        <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
          {items.map(({ book, quantity, lineTotal }) => (
            <li key={book.id} className="flex justify-between gap-3 text-sm">
              <span className="min-w-0"><span className="tabular font-semibold">{quantity} ×</span> {book.title}</span>
              <span className="tabular shrink-0 font-semibold">{formatPrice(lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-line pt-4">
          <div className="flex justify-between">
            <dt className="text-ink-muted">Sous-total ({count})</dt>
            <dd className="tabular">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-muted">Livraison</dt>
            <dd className="tabular">{fee === 0 ? "Gratuite" : formatPrice(fee)}</dd>
          </div>
        </dl>
        <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
          <span className="font-heading font-semibold">Total</span>
          <span className="tabular font-heading text-2xl font-bold">{formatPrice(total)}</span>
        </div>

        {status === "error" && (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-danger">{serverError}</p>
        )}
        {submitted && Object.keys(errors).length > 0 && (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-danger">
            Merci de corriger les champs signalés.
          </p>
        )}

        <Button type="submit" size="lg" className="mt-5 w-full" disabled={status === "sending"}>
          {status === "sending" ? (
            <>
              <Loader2 aria-hidden className="size-5 animate-spin" /> Envoi…
            </>
          ) : (
            "Confirmer la commande"
          )}
        </Button>
        <p className="mt-3 text-center text-sm text-ink-muted">
          <Link href="/panier" className="underline underline-offset-2 hover:text-ink">Modifier le panier</Link>
        </p>
      </aside>
    </form>
    </>
  );
}
