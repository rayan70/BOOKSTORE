"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ClipboardList } from "lucide-react";

const LINKS = [
  { href: "/admin", label: "Commandes", icon: ClipboardList, match: (p: string) => p === "/admin" || p.startsWith("/admin/commandes") },
  { href: "/admin/livres", label: "Collection de livres", short: "Livres", icon: BookOpen, match: (p: string) => p.startsWith("/admin/livres") },
];

/** Rendered once per breakpoint: in the sidebar (desktop) or in the top bar (tablet, phone). */
export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Administration" className="flex min-w-0 items-center gap-1 lg:flex-col lg:items-stretch">
      {LINKS.map(({ href, label, short, icon: Icon, match }) => (
        <Link
          key={href}
          href={href}
          aria-current={match(pathname) ? "page" : undefined}
          className="admin-nav-link inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl px-3 text-sm font-semibold lg:min-h-12 lg:px-3.5"
        >
          <Icon aria-hidden className="size-[18px] shrink-0" />
          <span className="hidden sm:inline">{label}</span>
          <span className="sm:hidden">{short ?? label}</span>
        </Link>
      ))}
    </nav>
  );
}
