import { MessageCircleQuestion, Phone } from "lucide-react";
import { STORE } from "@/lib/store-config";

/** Reassurance for parents who prefer to ask a person. */
export function HelpBand() {
  return (
    <section aria-labelledby="help-title" className="container-page">
      <div className="reveal relative isolate overflow-hidden rounded-3xl bg-ink px-6 py-10 text-white sm:px-10 sm:py-12">
        <div aria-hidden className="absolute -right-20 -top-24 -z-10 size-72 rounded-full bg-brand/40 blur-3xl" />
        <div aria-hidden className="absolute -bottom-24 left-10 -z-10 size-60 rounded-full bg-teal-500/20 blur-3xl" />
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-4">
            <span className="hidden size-12 shrink-0 place-items-center rounded-2xl bg-white/10 sm:grid">
              <MessageCircleQuestion aria-hidden className="size-6 text-accent" />
            </span>
            <div>
              <h2 id="help-title" className="text-2xl font-bold sm:text-3xl">
                Vous ne trouvez pas un livre ?
              </h2>
              <p className="mt-2 max-w-xl text-white/80">
                Envoyez-nous la liste de l&apos;école ou appelez-nous : nous vérifions la disponibilité et préparons votre commande.
              </p>
            </div>
          </div>
          <a
            href={STORE.phoneHref}
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 font-semibold text-ink shadow-sm transition-colors duration-200 hover:bg-brand-soft"
          >
            <Phone aria-hidden className="size-5" /> Appeler la librairie
          </a>
        </div>
      </div>
    </section>
  );
}
