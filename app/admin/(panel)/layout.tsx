import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, LogOut } from "lucide-react";
import { requireAdmin } from "@/lib/server/auth";
import { logout } from "../actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { Logo, LogoMark } from "@/components/ui/Logo";
import { BookCover } from "@/components/books/BookCover";
import { illustrationBook } from "@/lib/illustration";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin | Librairie Arij" },
  robots: { index: false },
};

const NOTE_BOOK = illustrationBook("college", "8-college", "francais");

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="admin-shell flex min-h-dvh flex-1">
      {/* Desktop: navigation lives in the sidebar only */}
      <aside className="admin-sidebar sticky top-0 hidden h-dvh w-64 shrink-0 flex-col justify-between border-r border-line px-5 py-6 lg:flex">
        <div>
          <Logo href="/admin" subtitle="Espace de gestion" className="p-1" />
          <p className="mb-2 mt-10 px-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">Votre librairie</p>
          <AdminNav />
        </div>
        <div className="admin-sidebar-note group rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 shrink-0">
              <BookCover book={NOTE_BOOK} size="sm" />
            </div>
            <div>
              <p className="font-heading text-sm font-semibold">Chaque livre ouvre une porte.</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">Une belle collection commence ici.</p>
            </div>
          </div>
          <Link href="/" target="_blank" className="mt-3 inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-brand hover:text-brand-strong">
            Voir la boutique <ArrowUpRight aria-hidden className="size-4" />
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="admin-topbar sticky top-0 z-30 border-b border-line">
          <div className="container-page flex min-h-16 flex-wrap items-center gap-2 py-2 lg:flex-nowrap lg:py-0">
            <Link href="/admin" className="flex items-center gap-2 font-heading font-bold lg:hidden" aria-label="Librairie Arij — espace de gestion">
              <LogoMark size="sm" />
              <span className="hidden sm:inline">Librairie Arij</span>
            </Link>
            {/* Tablet and phone: navigation in the top bar (the sidebar is hidden) */}
            <div className="order-last w-full lg:hidden sm:order-none sm:w-auto">
              <AdminNav />
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Link
                href="/"
                target="_blank"
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-white px-3.5 text-sm font-semibold text-ink transition-colors hover:border-ink/30 hover:bg-sand"
              >
                <ArrowUpRight aria-hidden className="size-4" />
                <span className="hidden sm:inline">Ouvrir la boutique</span>
                <span className="sm:hidden">Boutique</span>
              </Link>
              <form action={logout}>
                <button
                  type="submit"
                  className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-3 text-sm font-semibold text-ink-muted transition-colors hover:bg-brand-soft hover:text-brand-strong"
                >
                  <LogOut aria-hidden className="size-[18px]" />
                  <span className="hidden md:inline">Déconnexion</span>
                  <span className="sr-only md:hidden">Déconnexion</span>
                </button>
              </form>
            </div>
          </div>
        </header>
        <main id="contenu" className="container-page admin-content w-full flex-1 py-7 sm:py-10">
          {children}
        </main>
        <footer className="container-page admin-content w-full py-5 text-xs font-medium text-ink-muted">
          Librairie Arij <span aria-hidden>·</span> Espace de gestion
        </footer>
      </div>
    </div>
  );
}
