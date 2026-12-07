"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, PackageSearch, Search, ShoppingCart, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { useCart } from "@/lib/cart-store";

export const NAV = [
  { href: "/", label: "Accueil" },
  { href: "/livres", label: "Nos livres" },
  { href: "/livres?niveau=primaire", label: "Primaire" },
  { href: "/livres?niveau=college", label: "Collège" },
  { href: "/livres?niveau=lycee", label: "Lycée" },
  { href: "/#contact", label: "Contact" },
];

function SearchForm({ id, autoFocus = false }: { id: string; autoFocus?: boolean }) {
  return (
    <form action="/livres" role="search" className="relative w-full">
      <label htmlFor={id} className="sr-only">
        Rechercher un livre
      </label>
      <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
      <input
        id={id}
        name="q"
        type="search"
        autoFocus={autoFocus}
        placeholder="Titre, matière, année…"
        className="h-11 w-full rounded-full border border-line bg-white pl-10 pr-4 text-[15px] text-ink placeholder:text-ink-muted/80 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
      />
    </form>
  );
}

function OrdersLink() {
  return (
    <Link
      href="/mes-commandes"
      className="grid size-11 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-sand"
      aria-label="Mes commandes"
      title="Mes commandes"
    >
      <PackageSearch aria-hidden className="size-5" />
    </Link>
  );
}

function CartLink() {
  const { count } = useCart();
  return (
    <Link
      href="/panier"
      data-cart-target
      className="relative grid size-11 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-sand"
      aria-label={count ? `Panier, ${count} article${count > 1 ? "s" : ""}` : "Panier, vide"}
    >
      <ShoppingCart aria-hidden className="size-5" />
      {count > 0 && (
        <span
          aria-hidden
          className="tabular absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] font-bold leading-5 text-white"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Close the mobile panels whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
    setSearchOpen(false);
  }

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : href === "/livres" ? pathname.startsWith("/livres") : false;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85">
      <div className="container-page flex h-16 items-center gap-3 lg:h-[72px] lg:gap-6">
        <Logo />

        <nav aria-label="Navigation principale" className="ml-2 hidden lg:block xl:ml-4">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="whitespace-nowrap rounded-full px-2.5 py-2 text-[15px] font-semibold xl:px-3 text-ink-muted transition-colors hover:bg-sand hover:text-ink aria-[current=page]:text-brand"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto hidden w-full max-w-xs min-w-40 md:block">
          <SearchForm id="search-desktop" />
        </div>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <button
            type="button"
            className="grid size-11 cursor-pointer place-items-center rounded-full text-ink hover:bg-sand md:hidden"
            aria-label={searchOpen ? "Fermer la recherche" : "Rechercher"}
            aria-expanded={searchOpen}
            aria-controls="mobile-search"
            onClick={() => setSearchOpen((v) => !v)}
          >
            {searchOpen ? <X aria-hidden className="size-5" /> : <Search aria-hidden className="size-5" />}
          </button>
          <OrdersLink />
          <CartLink />
          <button
            type="button"
            className="grid size-11 cursor-pointer place-items-center rounded-full text-ink hover:bg-sand lg:hidden"
            aria-label="Ouvrir le menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu aria-hidden className="size-6" />
          </button>
        </div>
      </div>

      {searchOpen && (
        <div id="mobile-search" className="container-page pb-3 md:hidden">
          <SearchForm id="search-mobile" autoFocus />
        </div>
      )}

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button
            type="button"
            aria-label="Fermer le menu"
            className="absolute inset-0 cursor-default bg-ink/40"
            onClick={() => setMenuOpen(false)}
          />
          <div id="mobile-menu" className="absolute inset-y-0 right-0 flex w-[min(20rem,85vw)] flex-col bg-paper shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-line px-4">
              <span className="font-heading font-bold">Menu</span>
              <button
                type="button"
                autoFocus
                className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-sand"
                aria-label="Fermer le menu"
                onClick={() => setMenuOpen(false)}
              >
                <X aria-hidden className="size-6" />
              </button>
            </div>
            <nav aria-label="Navigation mobile" className="flex-1 overflow-y-auto p-3">
              <ul className="space-y-1">
                {NAV.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className="flex min-h-12 items-center rounded-xl px-4 text-base font-semibold text-ink hover:bg-sand aria-[current=page]:bg-brand-soft aria-[current=page]:text-brand-strong"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/mes-commandes"
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-12 items-center gap-2 rounded-xl px-4 text-base font-semibold text-ink hover:bg-sand"
                  >
                    <PackageSearch aria-hidden className="size-5 text-brand" /> Mes commandes
                  </Link>
                </li>
              </ul>
            </nav>
            <div className="border-t border-line p-4">
              <Link
                href="/#trouver"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-12 items-center justify-center rounded-full bg-brand px-5 font-semibold text-white hover:bg-brand-strong"
              >
                Trouver mes livres
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
