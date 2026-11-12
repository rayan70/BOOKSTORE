"use server";

import { randomUUID } from "node:crypto";
import { and, eq, ne } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import { books } from "@/db/schema";
import { getYear, LEVELS, SUBJECTS } from "@/lib/curriculum";
import { requireAdmin } from "@/lib/server/auth";
import { BOOKS_TAG } from "@/lib/server/books";

export type BookFormState = {
  error?: string;
  fieldErrors?: Partial<Record<string, string>>;
};

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v));

const bookSchema = z
  .object({
    title: z.string().trim().min(3, "Titre trop court").max(200),
    author: optionalText(160),
    publisher: optionalText(160),
    level: z.enum(LEVELS.map((l) => l.id) as [string, ...string[]], { error: "Choisissez un niveau" }),
    yearId: z.string().min(1, "Choisissez une année"),
    sectionIds: z.array(z.string()),
    subject: z.string().refine((s) => s in SUBJECTS, "Choisissez une matière"),
    edition: optionalText(60),
    language: z.enum(["Français", "Arabe", "Anglais", "Bilingue"]),
    price: z
      .string()
      .trim()
      .transform((v) => Number(v.replace(",", ".")))
      .refine((n) => Number.isFinite(n) && n > 0 && n < 10000, "Prix invalide (ex. 12,500)"),
    stock: z.coerce.number({ error: "Stock invalide" }).int("Nombre entier").min(0, "Minimum 0").max(100000),
    coverImage: z
      .string()
      .trim()
      .transform((v) => (v === "" ? null : v))
      .refine((v) => v === null || /^https:\/\/\S+$/.test(v) || /^\/\S+$/.test(v), "Lien https://… ou chemin /images/…"),
    description: z.string().trim().max(2000),
    bestSeller: z.boolean(),
    active: z.boolean(),
  })
  .superRefine((b, ctx) => {
    const year = getYear(b.yearId);
    if (!year || year.level !== b.level) {
      ctx.addIssue({ code: "custom", message: "Année invalide pour ce niveau", path: ["yearId"] });
      return;
    }
    const bad = b.sectionIds.filter((s) => !year.sections.includes(s));
    if (bad.length) ctx.addIssue({ code: "custom", message: "Section invalide pour cette année", path: ["sectionIds"] });
  });

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);

async function uniqueSlug(base: string, exceptId?: string) {
  const db = await getDb();
  for (let i = 1; i < 50; i++) {
    const candidate = i === 1 ? base : `${base}-${i}`;
    const [hit] = await db
      .select({ id: books.id })
      .from(books)
      .where(exceptId ? and(eq(books.slug, candidate), ne(books.id, exceptId)) : eq(books.slug, candidate))
      .limit(1);
    if (!hit) return candidate;
  }
  return `${base}-${randomUUID().slice(0, 6)}`;
}

export async function saveBook(_prev: BookFormState, formData: FormData): Promise<BookFormState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "") || undefined;

  const parsed = bookSchema.safeParse({
    title: formData.get("title") ?? "",
    author: formData.get("author") ?? "",
    publisher: formData.get("publisher") ?? "",
    level: formData.get("level") ?? "",
    yearId: formData.get("yearId") ?? "",
    sectionIds: formData.getAll("sectionIds").map(String),
    subject: formData.get("subject") ?? "",
    edition: formData.get("edition") ?? "",
    language: formData.get("language") ?? "",
    price: formData.get("price") ?? "",
    stock: formData.get("stock") ?? "",
    coverImage: formData.get("coverImage") ?? "",
    description: formData.get("description") ?? "",
    bestSeller: formData.get("bestSeller") === "on",
    active: formData.get("active") === "on",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { error: "Corrigez les champs signalés.", fieldErrors };
  }

  const b = parsed.data;
  const values = {
    title: b.title,
    author: b.author,
    publisher: b.publisher,
    level: b.level,
    yearId: b.yearId,
    sectionIds: b.sectionIds,
    subject: b.subject,
    edition: b.edition,
    language: b.language,
    priceMillimes: Math.round(b.price * 1000),
    stock: b.stock,
    coverImage: b.coverImage,
    description: b.description,
    bestSeller: b.bestSeller,
    active: b.active,
    updatedAt: new Date(),
  };

  const db = await getDb();
  const slug = await uniqueSlug(`${slugify(b.title)}-${b.yearId}`, id);
  if (id) {
    const updated = await db.update(books).set({ ...values, slug }).where(eq(books.id, id)).returning({ id: books.id });
    if (!updated.length) return { error: "Ce livre n'existe plus." };
  } else {
    await db.insert(books).values({ ...values, id: `bk-${randomUUID().slice(0, 8)}`, slug });
  }

  updateTag(BOOKS_TAG);
  redirect(`/admin/livres?ok=${id ? "modifie" : "ajoute"}`);
}

export async function setBookActive(id: string, active: boolean) {
  await requireAdmin();
  const db = await getDb();
  await db.update(books).set({ active, updatedAt: new Date() }).where(eq(books.id, id));
  updateTag(BOOKS_TAG);
}

export async function updateStock(id: string, formData: FormData) {
  await requireAdmin();
  const stock = Number(formData.get("stock"));
  if (!Number.isInteger(stock) || stock < 0 || stock > 100000) return;
  const db = await getDb();
  await db.update(books).set({ stock, updatedAt: new Date() }).where(eq(books.id, id));
  updateTag(BOOKS_TAG);
}

/**
 * Permanently deletes a book. Past orders keep the title and price they were sold at
 * (order_items stores a copy), so order history stays correct.
 */
export async function deleteBook(id: string) {
  await requireAdmin();
  const db = await getDb();
  await db.delete(books).where(eq(books.id, id));
  updateTag(BOOKS_TAG);
  redirect("/admin/livres?ok=supprime");
}
