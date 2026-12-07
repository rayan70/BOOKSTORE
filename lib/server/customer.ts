import { cookies } from "next/headers";
import {
  CUSTOMER_COOKIE,
  createCustomerToken,
  customerCookieOptions,
  verifyCustomerToken,
} from "@/lib/customer-token";

/** Phone number of the customer browsing, or null when nobody is signed in. */
export async function getCustomerPhone(): Promise<string | null> {
  const store = await cookies();
  return verifyCustomerToken(store.get(CUSTOMER_COOKIE)?.value);
}

/** Remembers the customer for a couple of months so the history stays one click away. */
export async function startCustomerSession(phone: string) {
  const store = await cookies();
  store.set(CUSTOMER_COOKIE, await createCustomerToken(phone), customerCookieOptions);
}

export async function endCustomerSession() {
  const store = await cookies();
  store.delete(CUSTOMER_COOKIE);
}

/** Same options, for the Set-Cookie header written by app/api/orders/route.ts. */
export { customerCookieOptions };

/** "22 123 456" — used on the pages that show the signed-in phone number. */
export const formatPhone = (phone: string) => phone.replace(/(\d{2})(\d{3})(\d{3})/, "$1 $2 $3");
