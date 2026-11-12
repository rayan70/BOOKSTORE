import type { Metadata } from "next";
import Link from "next/link";
import { BookForm } from "@/components/admin/BookForm";

export const metadata: Metadata = { title: "Ajouter un livre" };

export default function NewBookPage() {
  return (
    <div className="admin-page">
      <Link href="/admin/livres" className="text-sm font-semibold text-ink-muted hover:text-ink">← Livres</Link>
      <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Ajouter un livre</h1>
      <div className="admin-form-wrap mt-6">
        <BookForm />
      </div>
    </div>
  );
}
