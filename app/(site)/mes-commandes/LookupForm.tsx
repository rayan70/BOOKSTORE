"use client";

import { useActionState, useEffect, useRef } from "react";
import { CircleAlert, Loader2, Search } from "lucide-react";
import { openSession, type LookupState } from "./actions";

const inputCls =
  "h-12 w-full rounded-xl border border-line bg-white px-3.5 text-[15px] text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

export function LookupForm() {
  const [state, action, pending] = useActionState<LookupState, FormData>(openSession, {});
  const phoneRef = useRef<HTMLInputElement>(null);
  const referenceRef = useRef<HTMLInputElement>(null);

  // The checkout saves the last order on the device: prefill it so a returning
  // customer only has to tap "Retrouver mes commandes".
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("arij:lastOrder");
      if (!raw) return;
      const last = JSON.parse(raw) as { phone?: string; reference?: string };
      if (phoneRef.current && !phoneRef.current.value && last.phone) phoneRef.current.value = last.phone;
      if (referenceRef.current && !referenceRef.current.value && last.reference) referenceRef.current.value = last.reference;
    } catch {
      // Unreadable storage: the fields simply stay empty.
    }
  }, []);

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="lookup-phone" className="mb-1.5 block text-sm font-semibold">
          Téléphone
        </label>
        <input
          ref={phoneRef}
          id="lookup-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="22 123 456"
          aria-describedby="lookup-phone-hint"
          className={inputCls}
        />
        <p id="lookup-phone-hint" className="mt-1 text-sm text-ink-muted">
          Le numéro indiqué lors de la commande.
        </p>
      </div>

      <div>
        <label htmlFor="lookup-reference" className="mb-1.5 block text-sm font-semibold">
          Référence d&apos;une commande
        </label>
        <input
          ref={referenceRef}
          id="lookup-reference"
          name="reference"
          autoComplete="off"
          spellCheck={false}
          placeholder="ARJ-XXXXXXX"
          aria-describedby="lookup-reference-hint"
          className={`${inputCls} tabular uppercase placeholder:normal-case`}
        />
        <p id="lookup-reference-hint" className="mt-1 text-sm text-ink-muted">
          Une seule suffit : toutes vos commandes s&apos;afficheront ensuite.
        </p>
      </div>

      {state.error && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-sm font-semibold text-danger">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" /> {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand px-6 font-semibold text-white shadow-sm transition-colors hover:bg-brand-strong disabled:opacity-60"
      >
        {pending ? <Loader2 aria-hidden className="size-5 animate-spin" /> : <Search aria-hidden className="size-5" />}
        Retrouver mes commandes
      </button>
    </form>
  );
}
