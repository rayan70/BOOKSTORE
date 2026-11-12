"use client";

import { useTransition } from "react";
import { Eye, EyeOff, Loader2, Trash2 } from "lucide-react";
import { deleteBook, setBookActive } from "@/app/admin/(panel)/livres/actions";

/** Hide/show and delete buttons for one book (delete asks for confirmation first). */
export function BookRowActions({ id, title, active }: { id: string; title: string; active: boolean }) {
  const [pending, start] = useTransition();
  const btn =
    "grid size-10 cursor-pointer place-items-center rounded-full border border-line bg-white transition-colors disabled:opacity-50";

  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={() => start(() => setBookActive(id, !active))}
        className={`${btn} hover:bg-sand`}
        aria-label={active ? `Masquer « ${title} » de la boutique` : `Afficher « ${title} » dans la boutique`}
        title={active ? "Masquer de la boutique" : "Afficher dans la boutique"}
      >
        {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : active ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (window.confirm(`Supprimer définitivement « ${title} » ?\n\nCette action est irréversible. Les anciennes commandes gardent le titre et le prix.\nAstuce : « Masquer » le retire de la boutique sans le supprimer.`)) {
            start(() => deleteBook(id));
          }
        }}
        className={`${btn} text-danger hover:border-red-200 hover:bg-red-50`}
        aria-label={`Supprimer « ${title} »`}
        title="Supprimer"
      >
        <Trash2 aria-hidden className="size-4" />
      </button>
    </>
  );
}
