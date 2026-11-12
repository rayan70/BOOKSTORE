import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { createOrder, orderInputSchema, OrderError } from "@/lib/server/orders";
import { BOOKS_TAG } from "@/lib/server/books";

/** POST /api/orders — called by the checkout page. */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = orderInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Certaines informations sont invalides.", issues: parsed.error.issues.map((i) => i.message) },
      { status: 400 },
    );
  }

  try {
    const result = await createOrder(parsed.data);
    // Stock changed: refresh the public catalogue.
    revalidateTag(BOOKS_TAG, "max");
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof OrderError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("Order creation failed", err);
    return NextResponse.json({ error: "La commande n'a pas pu être enregistrée. Réessayez ou appelez-nous." }, { status: 500 });
  }
}
