"use server";

import { redirect } from "next/navigation";
import { PHONE_REGEX } from "@/lib/customer-token";
import { endCustomerSession, startCustomerSession } from "@/lib/server/customer";
import { customerOwnsReference, normalizeReference } from "@/lib/server/orders";

export type LookupState = { error?: string };

/** Same normalisation as the checkout: keeps only the 8 digits. */
const normalizePhone = (v: string) => v.replace(/[\s.-]/g, "").replace(/^(\+216|00216)/, "");

/**
 * Opens a customer session from a phone number and any one of its order
 * references. Knowing the reference keeps the history private: a phone number
 * alone is not enough to read someone else's orders.
 */
export async function openSession(_prev: LookupState, formData: FormData): Promise<LookupState> {
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const reference = normalizeReference(String(formData.get("reference") ?? ""));

  if (!PHONE_REGEX.test(phone)) return { error: "Numéro tunisien à 8 chiffres, par exemple 22 123 456." };
  if (!reference) return { error: "Indiquez la référence d'une de vos commandes (ARJ-…)." };

  if (!(await customerOwnsReference(phone, reference))) {
    await new Promise((resolve) => setTimeout(resolve, 500)); // slows down guessing
    return { error: "Aucune commande ne correspond à ce numéro et à cette référence." };
  }

  await startCustomerSession(phone);
  redirect("/mes-commandes");
}

export async function signOut() {
  await endCustomerSession();
  redirect("/mes-commandes");
}
