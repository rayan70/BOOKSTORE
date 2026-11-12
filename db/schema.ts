import { boolean, index, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

/**
 * Database schema (PostgreSQL).
 * Money is stored in millimes (1 DT = 1000 millimes) as integers, so there are no rounding errors.
 */

export const books = pgTable(
  "books",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    author: text("author"),
    publisher: text("publisher"),
    level: text("level").notNull(), // primaire | college | lycee
    yearId: text("year_id").notNull(),
    /** Lycée sections this book targets. Empty = all sections of the year. */
    sectionIds: text("section_ids").array().notNull().default([]),
    subject: text("subject").notNull(),
    edition: text("edition"),
    language: text("language").notNull(),
    priceMillimes: integer("price_millimes").notNull(),
    stock: integer("stock").notNull().default(0),
    coverImage: text("cover_image"),
    description: text("description").notNull().default(""),
    bestSeller: boolean("best_seller").notNull().default(false),
    /** false = hidden from the shop (deleted books are kept so old orders stay readable). */
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("books_year_idx").on(t.yearId), index("books_active_idx").on(t.active)],
);

import type { OrderStatus } from "../lib/order-status";
export { ORDER_STATUSES, type OrderStatus } from "../lib/order-status";

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    reference: text("reference").notNull().unique(),
    status: text("status").$type<OrderStatus>().notNull().default("nouvelle"),
    customerName: text("customer_name").notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    deliveryMethod: text("delivery_method").notNull(),
    governorate: text("governorate"),
    city: text("city"),
    address: text("address"),
    paymentMethod: text("payment_method").notNull(),
    note: text("note"),
    /** Private note for the bookstore staff. */
    adminNote: text("admin_note"),
    subtotalMillimes: integer("subtotal_millimes").notNull(),
    deliveryFeeMillimes: integer("delivery_fee_millimes").notNull(),
    totalMillimes: integer("total_millimes").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("orders_status_idx").on(t.status), index("orders_created_idx").on(t.createdAt)],
);

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  bookId: text("book_id").references(() => books.id, { onDelete: "set null" }),
  /** Copy of the title and price at order time, so the order never changes afterwards. */
  title: text("title").notNull(),
  unitPriceMillimes: integer("unit_price_millimes").notNull(),
  quantity: integer("quantity").notNull(),
});

export type BookRow = typeof books.$inferSelect;
export type NewBookRow = typeof books.$inferInsert;
export type OrderRow = typeof orders.$inferSelect;
export type OrderItemRow = typeof orderItems.$inferSelect;
