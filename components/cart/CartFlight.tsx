"use client";

import { useEffect } from "react";
import { CART_ADD_EVENT, type CartAddDetail } from "@/lib/cart-events";

/**
 * Fly-to-cart: a small 3D book travels from the pressed button to the header cart,
 * which then bounces. Skipped (bounce only) when the visitor prefers reduced motion.
 */
export function CartFlight() {
  useEffect(() => {
    const onAdd = (e: Event) => {
      const { from, bg, band } = (e as CustomEvent<CartAddDetail>).detail;
      // The visible cart icon (desktop and mobile headers share the same one).
      const target = [...document.querySelectorAll<HTMLElement>("[data-cart-target]")].find((el) => el.offsetParent !== null);
      if (!target) return;

      const bump = () => {
        target.animate(
          [{ transform: "scale(1)" }, { transform: "scale(1.22)" }, { transform: "scale(0.94)" }, { transform: "scale(1)" }],
          { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );
      };

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        bump();
        return;
      }

      const to = target.getBoundingClientRect();
      const W = 30;
      const H = 40;
      const startX = from.x + from.width / 2 - W / 2;
      const startY = from.y + from.height / 2 - H / 2;
      const endX = to.left + to.width / 2 - W / 2;
      const endY = to.top + to.height / 2 - H / 2;

      const book = document.createElement("div");
      book.setAttribute("aria-hidden", "true");
      book.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${H}px;z-index:60;pointer-events:none;perspective:300px;`;
      book.innerHTML = `
        <div style="position:absolute;inset:0;transform-style:preserve-3d;border-radius:2px 4px 4px 2px;
          background:linear-gradient(90deg,rgb(0 0 0/.25) 0 4px,${bg} 4px);
          box-shadow:3px 4px 0 #f3eadb,6px 8px 14px rgb(20 33 61/.35);">
          <div style="position:absolute;left:7px;right:5px;bottom:7px;height:3px;border-radius:2px;background:${band}"></div>
        </div>`;
      document.body.appendChild(book);

      // Arc path: rises a little before dropping into the cart.
      const midX = (startX + endX) / 2;
      const midY = Math.min(startY, endY) - 80;
      const anim = book.animate(
        [
          { transform: `translate(${startX}px, ${startY}px) rotateY(0deg) rotateZ(0deg) scale(1)`, opacity: 1 },
          { transform: `translate(${midX}px, ${midY}px) rotateY(180deg) rotateZ(-12deg) scale(1.15)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${endX}px, ${endY}px) rotateY(360deg) rotateZ(0deg) scale(0.35)`, opacity: 0.2 },
        ],
        { duration: 750, easing: "cubic-bezier(0.45, 0, 0.25, 1)" },
      );
      anim.onfinish = () => {
        book.remove();
        bump();
      };
      anim.oncancel = () => book.remove();
    };

    window.addEventListener(CART_ADD_EVENT, onAdd);
    return () => window.removeEventListener(CART_ADD_EVENT, onAdd);
  }, []);

  return null;
}
