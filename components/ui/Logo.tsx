import Link from "next/link";

/** The open-book mark, shared by the shop header, the admin and the login page. */
export function LogoMark({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center bg-brand text-white shadow-sm ${size === "sm" ? "size-9 rounded-xl" : "size-10 rounded-xl"}`}
    >
      <svg viewBox="0 0 24 24" className={size === "sm" ? "size-5" : "size-6"} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5Z" />
        <path d="M12 6.5V19" />
      </svg>
    </span>
  );
}

export function Logo({ className = "", href = "/", subtitle = "Livres scolaires" }: { className?: string; href?: string; subtitle?: string }) {
  return (
    <Link href={href} className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg ${className}`} aria-label="Librairie Arij — accueil">
      <LogoMark />
      <span className="leading-none">
        <span className="block font-heading text-lg font-bold text-ink">Librairie Arij</span>
        <span className="block text-xs font-semibold text-ink-muted">{subtitle}</span>
      </span>
    </Link>
  );
}
