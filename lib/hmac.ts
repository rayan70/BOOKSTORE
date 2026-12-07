/**
 * HMAC-SHA256 helpers shared by the admin session (lib/auth-token.ts) and the
 * customer order-tracking session (lib/customer-token.ts).
 * Uses Web Crypto so the same code runs in proxy.ts and in server code.
 */

const enc = new TextEncoder();

export function hmacSecret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET manquant ou trop court (32 caractères minimum).");
  return s;
}

const toBase64Url = (buf: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** Signs a payload and returns a URL-safe base64 signature. */
export async function signPayload(payload: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(hmacSecret()), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  return toBase64Url(await crypto.subtle.sign("HMAC", key, enc.encode(payload)));
}

/** Constant-time string comparison. */
export function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
