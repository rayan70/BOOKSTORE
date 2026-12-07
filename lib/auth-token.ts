/**
 * Signed admin session token: "<expiry ms>.<HMAC-SHA256 signature>".
 * Uses Web Crypto so it works both in proxy.ts and in server code.
 */

import { safeEqual, signPayload } from "./hmac";

export { safeEqual };

export const ADMIN_COOKIE = "arij_admin";
export const SESSION_HOURS = 12;

export async function createSessionToken() {
  const exp = String(Date.now() + SESSION_HOURS * 3600 * 1000);
  return `${exp}.${await signPayload(exp)}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  try {
    return safeEqual(sig, await signPayload(exp));
  } catch {
    return false;
  }
}
