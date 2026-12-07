import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { STORE } from "@/lib/store-config";
import { LEVELS } from "@/lib/curriculum";

function FacebookIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor">
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9Z" />
    </svg>
  );
}
function InstagramIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Footer() {
  const linkCls = "inline-flex min-h-9 items-center text-white/80 transition-colors hover:text-white";
  return (
    <footer id="contact" className="mt-20 bg-ink text-white">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-heading text-xl font-bold">Librairie Arij</p>
          <p className="mt-3 max-w-xs text-white/75">
            Livres scolaires et parascolaires, classés selon le système scolaire tunisien.
          </p>
          <div className="mt-5 flex gap-2">
            <a href={STORE.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook de Librairie Arij"
              className="grid size-11 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20">
              <FacebookIcon />
            </a>
            <a href={STORE.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram de Librairie Arij"
              className="grid size-11 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20">
              <InstagramIcon />
            </a>
          </div>
        </div>

        <nav aria-label="Liens du pied de page">
          <h2 className="font-heading text-base font-semibold">Navigation</h2>
          <ul className="mt-3 space-y-1">
            <li><Link className={linkCls} href="/">Accueil</Link></li>
            <li><Link className={linkCls} href="/livres">Nos livres</Link></li>
            {LEVELS.map((l) => (
              <li key={l.id}><Link className={linkCls} href={`/livres?niveau=${l.id}`}>{l.label}</Link></li>
            ))}
            <li><Link className={linkCls} href="/panier">Mon panier</Link></li>
            <li><Link className={linkCls} href="/mes-commandes">Mes commandes</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className="font-heading text-base font-semibold">Contact</h2>
          <ul className="mt-3 space-y-3 text-white/80">
            <li className="flex gap-3"><MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />{STORE.address}</li>
            <li className="flex gap-3">
              <Phone aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />
              <a className="hover:text-white" href={STORE.phoneHref}>{STORE.phone}</a>
            </li>
            <li className="flex gap-3">
              <Mail aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />
              <a className="break-all hover:text-white" href={`mailto:${STORE.email}`}>{STORE.email}</a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-heading text-base font-semibold">Horaires</h2>
          <ul className="mt-3 space-y-2 text-white/80">
            {STORE.hours.map((h) => (
              <li key={h} className="flex gap-3"><Clock aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />{h}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container-page py-5 text-sm text-white/65">
          © {new Date().getFullYear()} Librairie Arij. Tous droits réservés.
        </p>
      </div>
    </footer>
  );
}
