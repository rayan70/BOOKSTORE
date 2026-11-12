import type { Metadata } from "next";
import { LogoMark } from "@/components/ui/Logo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Espace admin", robots: { index: false } };

export default async function LoginPage(props: PageProps<"/admin/login">) {
  const sp = await props.searchParams;
  const suite = typeof sp.suite === "string" ? sp.suite : "";
  return (
    <main id="contenu" className="admin-login-scene grid min-h-dvh flex-1 place-items-center px-4 py-10 sm:px-6">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-line bg-card shadow-[var(--shadow-lift)] sm:grid-cols-[.9fr_1.1fr]">
        {/* Navy panel: same band as the shop's help banner */}
        <section
          className="relative isolate hidden min-h-[30rem] flex-col justify-between overflow-hidden bg-ink p-8 text-white sm:flex"
          aria-label="Bienvenue à la Librairie Arij"
        >
          <div aria-hidden className="absolute -right-20 -top-24 -z-10 size-72 rounded-full bg-brand/40 blur-3xl" />
          <div aria-hidden className="absolute -bottom-24 -left-10 -z-10 size-60 rounded-full bg-teal-500/20 blur-3xl" />
          <div className="flex items-center gap-2.5 font-heading text-lg font-bold">
            <LogoMark size="sm" /> Librairie Arij
          </div>

          {/* A 3D book built like the shop covers (front, page edge, back) */}
          <div aria-hidden className="book3d relative mx-auto my-8 aspect-[3/4] w-40" style={{ "--d": "24px" } as React.CSSProperties}>
            <div className="book3d-inner">
              <div className="book3d-back rounded-r-lg rounded-l-sm bg-brand-strong" />
              <div className="book3d-pages" />
              <div className="book3d-front overflow-hidden rounded-r-lg rounded-l-sm bg-brand">
                <div className="absolute inset-y-0 left-0 w-2.5 bg-black/20" />
                <div className="absolute inset-y-0 left-2.5 w-px bg-white/15" />
                <div className="absolute -right-8 -top-8 size-28 rounded-full bg-accent opacity-40" />
                <div className="absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-black/20" />
                <div className="absolute inset-x-5 bottom-7 text-center font-heading text-white">
                  <span className="block text-[10px] uppercase tracking-[.24em] text-white/75">Chapitre I</span>
                  <span className="mt-2 block text-2xl font-bold">Le savoir</span>
                  <span className="mt-1 block text-sm text-white/80">à portée de main</span>
                  <span className="mx-auto mt-4 block h-1 w-10 rounded-full bg-brand-soft" />
                </div>
              </div>
            </div>
          </div>

          <div>
            <p className="font-heading text-2xl font-semibold leading-snug">
              Une librairie bien rangée.
              <br />
              Des histoires prêtes à partir.
            </p>
            <p className="mt-3 text-sm text-white/75">Votre espace de gestion, tout simplement.</p>
          </div>
        </section>
        <div className="flex min-h-[30rem] items-center justify-center p-6 sm:p-10">
          <LoginForm suite={suite} />
        </div>
      </div>
    </main>
  );
}
