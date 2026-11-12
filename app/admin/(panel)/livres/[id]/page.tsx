import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { BookForm } from "@/components/admin/BookForm";
import { adminGetBook } from "@/lib/server/books";

export const metadata: Metadata = { title: "Modifier un livre" };

export default async function EditBookPage(props: PageProps<"/admin/livres/[id]">) {
  const { id } = await props.params;
  const book = await adminGetBook(id);
  if (!book) notFound();

  return (
    <div className="admin-page">
      <Link href="/admin/livres" className="text-sm font-semibold text-ink-muted hover:text-ink">← Livres</Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-bold sm:text-3xl">Modifier le livre</h1>
        {book.active && (
          <Link href={`/livres/${book.slug}`} target="_blank" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-strong">
            Voir dans la boutique <ExternalLink aria-hidden className="size-4" />
          </Link>
        )}
      </div>
      <div className="admin-form-wrap mt-6">
        <BookForm book={book} />
      </div>
    </div>
  );
}
