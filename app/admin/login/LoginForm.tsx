"use client";

import Link from "next/link";
import { useActionState } from "react";
import { CircleAlert, Loader2, LockKeyhole } from "lucide-react";
import { login, type LoginState } from "../actions";

export function LoginForm({ suite }: { suite: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <div className="admin-login-form w-full max-w-sm">
      <span className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand-strong">
        <LockKeyhole aria-hidden className="size-6" />
      </span>
      <h1 className="mt-5 text-2xl font-bold">Espace admin</h1>
      <p className="mt-1 text-ink-muted">Librairie Arij — gestion des livres et des commandes.</p>

      <form action={action} className="mt-6 space-y-4">
        <input type="hidden" name="suite" value={suite} />
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">
            Mot de passe
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoFocus
            autoComplete="current-password"
            aria-invalid={!!state.error || undefined}
            aria-describedby={state.error ? "password-error" : undefined}
            className="h-12 w-full rounded-xl border border-line bg-white px-3.5 text-[15px] focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
          {state.error && (
            <p id="password-error" className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-danger">
              <CircleAlert aria-hidden className="size-4" /> {state.error}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand px-6 font-semibold text-white shadow-sm transition-colors hover:bg-brand-strong disabled:opacity-60"
        >
          {pending && <Loader2 aria-hidden className="size-5 animate-spin" />} Se connecter
        </button>
      </form>
      <p className="mt-6 text-center text-sm">
        <Link href="/" className="text-ink-muted underline underline-offset-2 hover:text-ink">
          Retour à la boutique
        </Link>
      </p>
    </div>
  );
}
