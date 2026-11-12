"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type ReactNode } from "react";
import type { Book } from "@/lib/types";

// three.js is only downloaded in the browser, after the page is interactive.
const HeroBooksScene = dynamic(() => import("@/components/three/HeroBooksScene"), { ssr: false });

function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Shows the static illustration (server-rendered, instant) and swaps in the 3D scene
 * once it is ready. Without WebGL, the static illustration simply stays.
 */
export function HeroVisual({ books, fallback }: { books: Book[]; fallback: ReactNode }) {
  const [mode, setMode] = useState<"static" | "loading3d">("static");
  const [ready, setReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (!supportsWebGL()) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cancelled = false;
    // Wait for the web fonts so the covers drawn on canvas use Lexend.
    document.fonts.ready.then(() => {
      if (cancelled) return;
      setReducedMotion(mq.matches);
      setMode("loading3d");
    });
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => {
      cancelled = true;
      mq.removeEventListener("change", onChange);
    };
  }, []);

  return (
    <div aria-hidden className="relative mx-auto h-[320px] w-full max-w-lg sm:h-[420px]">
      <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`}>{fallback}</div>
      {mode === "loading3d" && (
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
          <HeroBooksScene books={books} reducedMotion={reducedMotion} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
