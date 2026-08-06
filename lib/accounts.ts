import { Prisma } from "@/app/generated/prisma/client";
import { hashPassword, fakeVerifyPassword, verifyPassword } from "@/lib/passwords";
import prisma from "@/lib/prisma";
import { signInSchema, signUpSchema, type SignUpValues } from "@/lib/validation/auth";

/**
 * Creating and checking email/password accounts.
 *
 * Kept apart from `lib/auth.ts` so the NextAuth config stays a config, and
 * apart from `lib/actions/auth.ts` because a "use server" file may only export
 * async functions.
 */

export type AuthErrorCode = "invalid-input" | "invalid-credentials" | "email-taken" | "unknown";

export type AuthResult = { ok: true } | { ok: false; error: AuthErrorCode };

/** A user shaped the way Auth.js wants it back from `authorize`. */
export interface AuthorizedUser {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
}

/**
 * Checks an email/password pair. Returns null for every kind of failure —
 * "no such account" and "wrong password" have to be indistinguishable from
 * outside, or the form becomes a way to enumerate who has registered.
 */
export async function verifyCredentials(input: unknown): Promise<AuthorizedUser | null> {
  const parsed = await signInSchema.validate(input).catch(() => null);
  if (!parsed) return null;

  const user = await prisma.user.findUnique({
    where: { email: parsed.email },
    select: { id: true, name: true, email: true, image: true, passwordHash: true },
  });

  // No account, or one that only ever signed in through Google/GitHub and so
  // has nothing to compare against.
  if (!user?.passwordHash) {
    await fakeVerifyPassword(parsed.password);
    return null;
  }

  if (!(await verifyPassword(parsed.password, user.passwordHash))) return null;

  return { id: user.id, name: user.name, email: user.email, image: user.image };
}

/**
 * Registers a new email/password account.
 *
 * An email already in the table is refused outright, even when it belongs to an
 * OAuth user with no password. Letting this set one would hand the existing
 * account to anyone who knows the address — linking a password to a Google
 * account is a thing you do from inside that session, not from the signup form.
 */
export async function signUp(input: SignUpValues): Promise<AuthResult> {
  const parsed = await signUpSchema.validate(input).catch(() => null);
  if (!parsed) return { ok: false, error: "invalid-input" };

  try {
    await prisma.user.create({
      data: {
        name: parsed.name,
        email: parsed.email,
        passwordHash: await hashPassword(parsed.password),
      },
    });

    return { ok: true };
  } catch (error) {
    // P2002 is the unique constraint on users.email. Racing signups for the
    // same address land here too, which is why this is caught rather than
    // pre-checked with a findUnique.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false, error: "email-taken" };
    }

    console.error("Sign up failed", error);
    return { ok: false, error: "unknown" };
  }
}
