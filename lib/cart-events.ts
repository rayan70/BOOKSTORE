/** Lets "add to cart" buttons start the fly-to-cart animation without knowing where the cart is. */

export const CART_ADD_EVENT = "arij:cart-add";

export type CartAddDetail = {
  /** Where the flying book starts (usually the button that was pressed). */
  from: { x: number; y: number; width: number; height: number };
  /** Cover colours of the book. */
  bg: string;
  band: string;
};

export function announceCartAdd(detail: CartAddDetail) {
  window.dispatchEvent(new CustomEvent<CartAddDetail>(CART_ADD_EVENT, { detail }));
}
