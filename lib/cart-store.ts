"use client";

import { useMemo, useSyncExternalStore } from "react";
import { useBooks } from "@/components/providers/BooksProvider";
import type { Book, CartLine } from "./types";

/**
 * Cart state: a tiny external store persisted in localStorage.
 * To move the cart server-side later, keep these exported functions and change their bodies.
 */

const STORAGE_KEY = "arij-cart-v1";
const MAX_QTY = 20;
const EMPTY: CartLine[] = [];

let lines: CartLine[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as CartLine[]) : [];
    lines = Array.isArray(parsed)
      ? parsed.filter((l) => typeof l?.bookId === "string" && Number.isInteger(l.quantity) && l.quantity > 0)
      : [];
  } catch {
    lines = [];
  }
}

function commit(next: CartLine[]) {
  lines = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: cart still works for this visit */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      loaded = false;
      load();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const getSnapshot = () => {
  load();
  return lines;
};
const getServerSnapshot = () => EMPTY;

export const cart = {
  add(bookId: string, quantity = 1) {
    load();
    const existing = lines.find((l) => l.bookId === bookId);
    commit(
      existing
        ? lines.map((l) => (l.bookId === bookId ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + quantity) } : l))
        : [...lines, { bookId, quantity: Math.min(MAX_QTY, quantity) }],
    );
  },
  setQuantity(bookId: string, quantity: number) {
    load();
    if (quantity <= 0) return cart.remove(bookId);
    commit(lines.map((l) => (l.bookId === bookId ? { ...l, quantity: Math.min(MAX_QTY, quantity) } : l)));
  },
  remove(bookId: string) {
    load();
    commit(lines.filter((l) => l.bookId !== bookId));
  },
  clear() {
    commit([]);
  },
  MAX_QTY,
};

export type CartItem = CartLine & { book: Book; lineTotal: number };

/** Cart lines joined with the current catalogue (books removed from the shop are skipped). */
export function useCart() {
  const current = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const books = useBooks();
  const byId = useMemo(() => new Map(books.map((b) => [b.id, b])), [books]);
  const items: CartItem[] = current.flatMap((l) => {
    const book = byId.get(l.bookId);
    return book ? [{ ...l, book, lineTotal: book.price * l.quantity }] : [];
  });
  const count = items.reduce((n, i) => n + i.quantity, 0);
  const subtotal = items.reduce((n, i) => n + i.lineTotal, 0);
  return { items, count, subtotal };
}
