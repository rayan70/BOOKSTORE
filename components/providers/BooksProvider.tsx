"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Book } from "@/lib/types";

const BooksContext = createContext<Book[]>([]);

/** Gives client components (finder, filters, cart) the shop catalogue loaded on the server. */
export function BooksProvider({ books, children }: { books: Book[]; children: ReactNode }) {
  return <BooksContext.Provider value={books}>{children}</BooksContext.Provider>;
}

export const useBooks = () => useContext(BooksContext);
