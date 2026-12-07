import { and, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import {
  books,
  orderItems,
  orders,
  ORDER_STATUSES,
  type OrderItemRow,
  type OrderRow,
  type OrderStatus,
} from "@/db/schema";
import { DELIVERY_METHODS, GOVERNORATES, PAYMENT_METHODS, deliveryFee } from "@/lib/store-config";

/* ---------------- Validation of what the checkout sends ---------------- */

const phoneRegex = /^[2-9]\d{7}$/;

export const orderInputSchema = z
  .object({
    customer: z.object({
      fullName: z.string().trim().min(3).max(120),
      phone: z
        .string()
        .transform((v) => v.replace(/[\s.-]/g, "").replace(/^(\+216|00216)/, ""))
        .refine((v) => phoneRegex.test(v), "Numéro de téléphone invalide"),
      email: z.union([z.email().max(200), z.literal("")]).optional(),
    }),
    delivery: z.object({
      methodId: z.string(),
      governorate: z.string().optional(),
      city: z.string().trim().max(120).optional(),
      address: z.string().trim().max(300).optional(),
    }),
    paymentMethodId: z.string(),
    note: z.string().trim().max(1000).optional(),
    lines: z
      .array(z.object({ bookId: z.string().min(1).max(64), quantity: z.number().int().min(1).max(20) }))
      .min(1)
      .max(50),
  })
  .superRefine((o, ctx) => {
    const method = DELIVERY_METHODS.find((d) => d.id === o.delivery.methodId);
    if (!method) {
      ctx.addIssue({ code: "custom", message: "Mode de livraison inconnu", path: ["delivery", "methodId"] });
      return;
    }
    if (method.needsAddress) {
      if (!o.delivery.governorate || !GOVERNORATES.includes(o.delivery.governorate))
        ctx.addIssue({ code: "custom", message: "Gouvernorat invalide", path: ["delivery", "governorate"] });
      if (!o.delivery.city || o.delivery.city.length < 2)
        ctx.addIssue({ code: "custom", message: "Ville manquante", path: ["delivery", "city"] });
      if (!o.delivery.address || o.delivery.address.length < 5)
        ctx.addIssue({ code: "custom", message: "Adresse manquante", path: ["delivery", "address"] });
    }
    const payment = PAYMENT_METHODS.find((p) => p.id === o.paymentMethodId);
    if (!payment || (payment.onlyFor && !payment.onlyFor.includes(method.id)))
      ctx.addIssue({ code: "custom", message: "Mode de paiement non disponible", path: ["paymentMethodId"] });
  });

export type OrderInput = z.infer<typeof orderInputSchema>;

export class OrderError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

function newReference() {
  const time = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 4);
  return `ARJ-${time}${rand}`;
}

/** Customers retype their reference in any case, with or without the dash. */
export function normalizeReference(value: string) {
  const cleaned = value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  return cleaned.startsWith("ARJ") ? `ARJ-${cleaned.slice(3)}` : cleaned;
}

/**
 * Creates an order in one transaction: prices come from the database (never from the browser),
 * and stock is reserved atomically so two customers cannot buy the last copy twice.
 */
export async function createOrder(input: OrderInput) {
  const db = await getDb();

  // Merge duplicate lines for the same book.
  const qtyById = new Map<string, number>();
  for (const l of input.lines) qtyById.set(l.bookId, Math.min(20, (qtyById.get(l.bookId) ?? 0) + l.quantity));
  const ids = [...qtyById.keys()];

  return db.transaction(async (tx) => {
    const rows = await tx.select().from(books).where(and(inArray(books.id, ids), eq(books.active, true)));
    if (rows.length !== ids.length) throw new OrderError("Un livre de votre panier n'est plus disponible. Actualisez la page.", 409);

    let subtotal = 0;
    for (const b of rows) {
      const qty = qtyById.get(b.id)!;
      // Decrement only if enough stock remains (atomic check).
      const updated = await tx
        .update(books)
        .set({ stock: sql`${books.stock} - ${qty}`, updatedAt: new Date() })
        .where(and(eq(books.id, b.id), gte(books.stock, qty)))
        .returning({ id: books.id });
      if (!updated.length) {
        throw new OrderError(
          b.stock > 0
            ? `Il ne reste que ${b.stock} exemplaire(s) de « ${b.title} ».`
            : `« ${b.title} » est épuisé. Retirez-le du panier pour continuer.`,
          409,
        );
      }
      subtotal += b.priceMillimes * qty;
    }

    const method = DELIVERY_METHODS.find((d) => d.id === input.delivery.methodId)!;
    const fee = Math.round(deliveryFee(method, subtotal / 1000) * 1000);
    const reference = newReference();

    const [order] = await tx
      .insert(orders)
      .values({
        reference,
        customerName: input.customer.fullName,
        phone: input.customer.phone,
        email: input.customer.email || null,
        deliveryMethod: method.id,
        governorate: method.needsAddress ? input.delivery.governorate : null,
        city: method.needsAddress ? input.delivery.city : null,
        address: method.needsAddress ? input.delivery.address : null,
        paymentMethod: input.paymentMethodId,
        note: input.note || null,
        subtotalMillimes: subtotal,
        deliveryFeeMillimes: fee,
        totalMillimes: subtotal + fee,
      })
      .returning({ id: orders.id });

    await tx.insert(orderItems).values(
      rows.map((b) => ({
        orderId: order.id,
        bookId: b.id,
        title: b.title,
        unitPriceMillimes: b.priceMillimes,
        quantity: qtyById.get(b.id)!,
      })),
    );

    return { reference, totalMillimes: subtotal + fee };
  });
}

/* ---------------- Customer order history ----------------
   There are no accounts in the shop: the normalised phone number is what ties
   a customer to their orders, so every query below is filtered by it. */

export type OrderWithItems = OrderRow & { items: OrderItemRow[] };

async function attachItems(rows: OrderRow[]): Promise<OrderWithItems[]> {
  if (rows.length === 0) return [];
  const db = await getDb();
  const items = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, rows.map((r) => r.id)))
    .orderBy(orderItems.id);
  const byOrder = new Map<number, OrderItemRow[]>();
  for (const item of items) {
    const list = byOrder.get(item.orderId);
    if (list) list.push(item);
    else byOrder.set(item.orderId, [item]);
  }
  return rows.map((row) => ({ ...row, items: byOrder.get(row.id) ?? [] }));
}

/** Every order placed with this phone number, newest first. */
export async function customerListOrders(phone: string, limit = 60): Promise<OrderWithItems[]> {
  const db = await getDb();
  const rows = await db.select().from(orders).where(eq(orders.phone, phone)).orderBy(desc(orders.createdAt)).limit(limit);
  return attachItems(rows);
}

/** One order — only when it belongs to this phone number. */
export async function customerGetOrder(phone: string, reference: string): Promise<OrderWithItems | undefined> {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.phone, phone), eq(orders.reference, normalizeReference(reference))))
    .limit(1);
  if (!row) return undefined;
  const [order] = await attachItems([row]);
  return order;
}

/** Does this phone own an order with this reference? Used to open a session. */
export async function customerOwnsReference(phone: string, reference: string) {
  const db = await getDb();
  const [row] = await db
    .select({ id: orders.id })
    .from(orders)
    .where(and(eq(orders.phone, phone), eq(orders.reference, normalizeReference(reference))))
    .limit(1);
  return Boolean(row);
}

/** CRM view: the other orders placed by the same customer. */
export async function adminCustomerOrders(phone: string, limit = 50) {
  const db = await getDb();
  return db
    .select({
      id: orders.id,
      reference: orders.reference,
      status: orders.status,
      deliveryMethod: orders.deliveryMethod,
      totalMillimes: orders.totalMillimes,
      createdAt: orders.createdAt,
      itemCount: sql<number>`(select coalesce(sum(oi.quantity), 0)::int from order_items oi where oi.order_id = "orders"."id")`,
    })
    .from(orders)
    .where(eq(orders.phone, phone))
    .orderBy(desc(orders.createdAt))
    .limit(limit);
}

/* ---------------- Admin ---------------- */

export async function adminListOrders(status?: OrderStatus) {
  const db = await getDb();
  // Table names are written out: inside a subquery an unqualified "id" would mean order_items.id.
  const itemCount = sql<number>`(select coalesce(sum(oi.quantity), 0)::int from order_items oi where oi.order_id = "orders"."id")`;
  return db
    .select({
      id: orders.id,
      reference: orders.reference,
      status: orders.status,
      customerName: orders.customerName,
      phone: orders.phone,
      deliveryMethod: orders.deliveryMethod,
      governorate: orders.governorate,
      totalMillimes: orders.totalMillimes,
      createdAt: orders.createdAt,
      itemCount,
    })
    .from(orders)
    .where(status ? eq(orders.status, status) : undefined)
    .orderBy(desc(orders.createdAt))
    .limit(200);
}

export async function adminCountOrdersByStatus() {
  const db = await getDb();
  const rows = await db
    .select({ status: orders.status, count: sql<number>`count(*)::int` })
    .from(orders)
    .groupBy(orders.status);
  const counts = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0])) as Record<OrderStatus, number>;
  for (const r of rows) counts[r.status] = r.count;
  return counts;
}

export async function adminGetOrder(id: number) {
  const db = await getDb();
  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order) return undefined;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id)).orderBy(orderItems.id);
  return { ...order, items };
}
