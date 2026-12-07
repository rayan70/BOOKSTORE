/**
 * Signed "customer" token: "<phone>.<expiry ms>.<HMAC-SHA256 signature>".
 *
 * The shop has no accounts: placing an order signs the phone number in a
 * cookie so the customer can come back and read their order history from
 * /mes-commandes. The phone number is what links an order to a customer.
 */

import { safeEqual, signPayload } from "./hmac";

export const CUSTOMER_COOKIE = "arij_client";
export const CUSTOMER_SESSION_DAYS = 60;
/** Tunisian mobile / landline: 8 digits, stored without the +216 prefix. */
export const PHONE_REGEX = /^[2-9]\d{7}$/;

/** Cookie options shared by the Server Action (cookies().set) and the API route (response.cookies.set). */
export const customerCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: CUSTOMER_SESSION_DAYS * 24 * 3600,
} as const;

export async function createCustomerToken(phone: string) {
  const exp = String(Date.now() + CUSTOMER_SESSION_DAYS * 24 * 3600 * 1000);
  const payload = `${phone}.${exp}`;
  return `${payload}.${await signPayload(payload)}`;
}

/** Returns the phone number stored in a valid token, or null. */
export async function verifyCustomerToken(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  const [phone, exp, sig] = token.split(".");
  if (!phone || !exp || !sig) return null;
  if (!PHONE_REGEX.test(phone) || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return null;
  try {
    return safeEqual(sig, await signPayload(`${phone}.${exp}`)) ? phone : null;
  } catch {
    return null;
  }
}
