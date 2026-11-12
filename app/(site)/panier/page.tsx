import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";
import { CheckoutSteps } from "@/components/cart/CheckoutSteps";

export const metadata: Metadata = { title: "Mon panier" };

export default function CartPage() {
  return (
    <div className="container-page py-8 sm:py-10">
      <h1 className="text-3xl font-bold sm:text-4xl">Mon panier</h1>
      <div className="mt-6">
        <CheckoutSteps current={1} />
        <CartView />
      </div>
    </div>
  );
}
