"use server";

import { AuthError } from "next-auth";
import { signUp, type AuthResult } from "@/lib/accounts";
import { signIn } from "@/lib/auth";
import type { SignInValues, SignUpValues } from "@/lib/validation/auth";

/**
 * Server actions for the login screen.
 *
 * Each one ends in `signIn(...)`, which on success throws the redirect that
 * sends the browser to `redirectTo` — so the happy path never returns. Only
 * failures come back as a value, which is why the return type has no `ok: true`
 * case that the form actually observes.
 *
 * The `catch` re-throws anything that is not an `AuthError` on purpose: that
 * redirect is a thrown NEXT_REDIRECT, and swallowing it would leave the user
 * signed in on a page that just sits there.
 */

async function signInWith(credentials: SignInValues, redirectTo: string): Promise<AuthResult> {
  try {
    await signIn("credentials", { ...credentials, redirectTo });
    return { ok: true };
  } catch (error) {
    if (error instanceof AuthError) {
      return { ok: false, error: error.type === "CredentialsSignin" ? "invalid-credentials" : "unknown" };
    }

    throw error;
  }
}

export async function signInAction(values: SignInValues, redirectTo = "/"): Promise<AuthResult> {
  return signInWith(values, redirectTo);
}

/** Registers the account, then signs it straight in — no "now log in" step. */
export async function signUpAction(values: SignUpValues, redirectTo = "/"): Promise<AuthResult> {
  const created = await signUp(values);
  if (!created.ok) return created;

  return signInWith({ email: values.email, password: values.password }, redirectTo);
}

export async function signInWithProviderAction(providerId: string, redirectTo = "/"): Promise<void> {
  await signIn(providerId, { redirectTo });
}
