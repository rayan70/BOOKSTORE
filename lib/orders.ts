import type { CartLine } from "./types";

/** What the checkout sends. Prices and totals are recalculated on the server. */
export type OrderRequest = {
  customer: { fullName: string; phone: string; email?: string };
  delivery: { methodId: string; governorate?: string; city?: string; address?: string };
  paymentMethodId: string;
  note?: string;
  lines: CartLine[];
};

export type OrderResult = { ok: true; reference: string; total: number } | { ok: false; error: string };

/** Sends the order to POST /api/orders (app/api/orders/route.ts). */
export async function submitOrder(order: OrderRequest): Promise<OrderResult> {
  try {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error ?? "La commande n'a pas pu être envoyée." };
    return { ok: true, reference: data.reference, total: data.totalMillimes / 1000 };
  } catch {
    return { ok: false, error: "Connexion impossible. Vérifiez votre connexion internet et réessayez." };
  }
}
