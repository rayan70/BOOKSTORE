"use server";

import { redirect } from "next/navigation";
import { checkPassword, endSession, startSession } from "@/lib/server/auth";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("suite") ?? "");
  if (!(await checkPassword(password))) {
    await new Promise((r) => setTimeout(r, 600)); // slows down password guessing
    return { error: "Mot de passe incorrect." };
  }
  await startSession();
  // Only allow redirects inside the admin area.
  redirect(next.startsWith("/admin/") ? next : "/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}
