CREATE TABLE "books" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"author" text,
	"publisher" text,
	"level" text NOT NULL,
	"year_id" text NOT NULL,
	"section_ids" text[] DEFAULT '{}' NOT NULL,
	"subject" text NOT NULL,
	"edition" text,
	"language" text NOT NULL,
	"price_millimes" integer NOT NULL,
	"stock" integer DEFAULT 0 NOT NULL,
	"cover_image" text,
	"description" text DEFAULT '' NOT NULL,
	"best_seller" boolean DEFAULT false NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "books_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "order_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" integer NOT NULL,
	"book_id" text,
	"title" text NOT NULL,
	"unit_price_millimes" integer NOT NULL,
	"quantity" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"reference" text NOT NULL,
	"status" text DEFAULT 'nouvelle' NOT NULL,
	"customer_name" text NOT NULL,
	"phone" text NOT NULL,
	"email" text,
	"delivery_method" text NOT NULL,
	"governorate" text,
	"city" text,
	"address" text,
	"payment_method" text NOT NULL,
	"note" text,
	"admin_note" text,
	"subtotal_millimes" integer NOT NULL,
	"delivery_fee_millimes" integer NOT NULL,
	"total_millimes" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_reference_unique" UNIQUE("reference")
);
--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_book_id_books_id_fk" FOREIGN KEY ("book_id") REFERENCES "public"."books"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "books_year_idx" ON "books" USING btree ("year_id");--> statement-breakpoint
CREATE INDEX "books_active_idx" ON "books" USING btree ("active");--> statement-breakpoint
CREATE INDEX "orders_status_idx" ON "orders" USING btree ("status");--> statement-breakpoint
CREATE INDEX "orders_created_idx" ON "orders" USING btree ("created_at");