"use server";

import { and, eq, gte, sql } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { getDb } from "@/db";
import { books, orderItems, orders, ORDER_STATUSES, type OrderStatus } from "@/db/schema";
import { requireAdmin } from "@/lib/server/auth";
import { BOOKS_TAG } from "@/lib/server/books";

export type StatusResult = { ok: true } | { ok: false; error: string };

/**
 * Changes an order's status.
 * Cancelling puts the books back in stock; re-opening a cancelled order reserves them again.
 */
export async function setOrderStatus(orderId: number, status: OrderStatus): Promise<StatusResult> {
  await requireAdmin();
  if (!ORDER_STATUSES.includes(status)) return { ok: false, error: "Statut inconnu." };
  const db = await getDb();

  try {
    await db.transaction(async (tx) => {
      const [order] = await tx.select({ status: orders.status }).from(orders).where(eq(orders.id, orderId)).limit(1);
      if (!order) throw new Error("Commande introuvable.");
      if (order.status === status) return;

      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
      const cancelling = status === "annulee";
      const reopening = order.status === "annulee";

      if (cancelling) {
        for (const it of items) {
          if (!it.bookId) continue; // book deleted since: nothing to restock
          await tx.update(books).set({ stock: sql`${books.stock} + ${it.quantity}` }).where(eq(books.id, it.bookId));
        }
      } else if (reopening) {
        for (const it of items) {
          if (!it.bookId) continue;
          const updated = await tx
            .update(books)
            .set({ stock: sql`${books.stock} - ${it.quantity}` })
            .where(and(eq(books.id, it.bookId), gte(books.stock, it.quantity)))
            .returning({ id: books.id });
          if (!updated.length) throw new Error(`Stock insuffisant pour « ${it.title} » : impossible de réactiver la commande.`);
        }
      }

      await tx.update(orders).set({ status, updatedAt: new Date() }).where(eq(orders.id, orderId));
    });
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erreur inconnue." };
  }

  updateTag(BOOKS_TAG); // stock may have changed
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function saveAdminNote(orderId: number, formData: FormData) {
  await requireAdmin();
  const note = String(formData.get("adminNote") ?? "").trim().slice(0, 2000);
  const db = await getDb();
  await db.update(orders).set({ adminNote: note || null, updatedAt: new Date() }).where(eq(orders.id, orderId));
  revalidatePath(`/admin/commandes/${orderId}`);
}
