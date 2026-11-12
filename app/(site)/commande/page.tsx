import type { Metadata } from "next";
import { CheckoutForm } from "@/components/cart/CheckoutForm";

export const metadata: Metadata = { title: "Commande" };

export default function CheckoutPage() {
  return (
    <div className="container-page py-8 sm:py-10">
      <h1 className="text-3xl font-bold sm:text-4xl">Finaliser ma commande</h1>
      <p className="mt-1 text-ink-muted">Trois étapes simples, sans création de compte.</p>
      <div className="mt-6">
        <CheckoutForm />
      </div>
    </div>
  );
}
