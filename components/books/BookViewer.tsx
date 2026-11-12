"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { BookOpen, Move3d, RotateCcw, RotateCw } from "lucide-react";
import type { Book } from "@/lib/types";
import type { ViewRequest } from "@/components/three/BookViewerScene";
import { BookCover } from "./BookCover";

const BookViewerScene = dynamic(() => import("@/components/three/BookViewerScene"), { ssr: false });

const FACES = [
  { id: "front", label: "Couverture", y: -0.45 },
  { id: "spine", label: "Tranche", y: Math.PI / 2 },
  { id: "back", label: "Dos", y: Math.PI },
] as const;
type Face = (typeof FACES)[number]["id"];

function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Product picture: the CSS 3D cover is shown at once; on WebGL devices a real 3D book
 * replaces it, which can be turned by drag, by the face buttons or with the arrow keys.
 */
export function BookViewer({ book }: { book: Book }) {
  const [mode, setMode] = useState<"static" | "3d">("static");
  const [ready, setReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [request, setRequest] = useState<ViewRequest>({ y: FACES[0].y, id: 0 });
  const [face, setFace] = useState<Face>("front");

  useEffect(() => {
    if (!supportsWebGL()) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      setReducedMotion(mq.matches);
      setMode("3d");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const go = (y: number) => setRequest((r) => ({ y, id: r.id + 1 }));
  const turn = (step: number) =>
    setRequest((r) => {
      const current = FACES.find((f) => f.id === face)?.y ?? r.y;
      return { y: current + step, id: r.id + 1 };
    });

  const is3d = mode === "3d";

  return (
    <div>
      <div
        className="relative mx-auto aspect-[4/5] w-full max-w-sm rounded-3xl bg-gradient-to-b from-brand-soft/50 to-sand ring-1 ring-line"
        role={is3d ? "group" : undefined}
        aria-label={is3d ? `Livre en 3D : ${book.title}. Flèches gauche et droite pour tourner.` : undefined}
        tabIndex={is3d ? 0 : undefined}
        onKeyDown={(e) => {
          if (!is3d) return;
          if (e.key === "ArrowLeft") { e.preventDefault(); turn(-Math.PI / 4); }
          if (e.key === "ArrowRight") { e.preventDefault(); turn(Math.PI / 4); }
        }}
      >
        <div aria-hidden className="absolute inset-0 rounded-3xl opacity-60 [background-image:radial-gradient(var(--color-line)_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className={`group absolute inset-0 grid place-items-center p-12 transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`}>
          <div className="w-full max-w-[13rem]">
            <BookCover book={book} size="lg" />
          </div>
        </div>
        {is3d && (
          <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
            <BookViewerScene
              book={book}
              request={request}
              reducedMotion={reducedMotion}
              onReady={() => setReady(true)}
              onFaceChange={setFace}
            />
          </div>
        )}
        {ready && (
          <p className="pointer-events-none absolute inset-x-0 top-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-ink-muted">
            <Move3d aria-hidden className="size-4" /> Faites glisser pour tourner le livre
          </p>
        )}
      </div>

      {ready && (
        <div className="mx-auto mt-3 flex max-w-sm items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => turn(-Math.PI / 4)}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-line bg-white text-ink transition-colors hover:bg-sand"
            aria-label="Tourner vers la gauche"
          >
            <RotateCcw aria-hidden className="size-4" />
          </button>
          <div role="group" aria-label="Voir le livre" className="flex gap-1 rounded-full border border-line bg-white p-1">
            {FACES.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={face === f.id}
                onClick={() => go(f.y)}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full px-3 text-sm font-semibold text-ink-muted transition-colors hover:text-ink aria-pressed:bg-ink aria-pressed:text-white"
              >
                {f.id === "front" && <BookOpen aria-hidden className="size-3.5" />}
                {f.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => turn(Math.PI / 4)}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-line bg-white text-ink transition-colors hover:bg-sand"
            aria-label="Tourner vers la droite"
          >
            <RotateCw aria-hidden className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
