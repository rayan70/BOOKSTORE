import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogView } from "@/components/catalog/CatalogView";

export const metadata: Metadata = {
  title: "Nos livres",
  description: "Livres parascolaires classés par niveau, année, section et matière.",
};

export default function CatalogPage() {
  return (
    <Suspense fallback={<div className="container-page py-10 text-ink-muted">Chargement du catalogue…</div>}>
      <CatalogView />
    </Suspense>
  );
}
