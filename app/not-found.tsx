import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <p className="font-heading text-6xl font-bold text-brand">404</p>
      <h1 className="mt-4 text-2xl font-bold">Page introuvable</h1>
      <p className="mt-2 text-ink-muted">Cette page n&apos;existe pas ou a été déplacée.</p>
      <ButtonLink href="/" className="mt-6">Retour à l&apos;accueil</ButtonLink>
    </div>
  );
}
