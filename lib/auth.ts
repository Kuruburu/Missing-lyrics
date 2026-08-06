import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import prisma from "@/lib/prisma";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { verifyCredentials } from "@/lib/accounts";

/**
 * The adapter stays: users and accounts still live in Postgres, because
 * `Song.createdById` / `Bundle.createdById` are foreign keys to `users.id` and
 * OAuth account linking needs somewhere to write.
 *
 * The *session* does not. With `strategy: "jwt"` it rides in an encrypted
 * cookie instead of the `sessions` table, so `auth()` is pure crypto and costs
 * no database round trip — and `proxy.ts` calls it on every single request.
 *
 * The trade is revocation: a signed-out or deleted user's cookie stays valid
 * until it expires, because there is no longer a row to delete.
 *
 * JWT is also what makes the Credentials provider below possible at all: the
 * adapter is never asked to create a session for it, which is the case Auth.js
 * does not support.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    GitHub,
    Google,
    /**
     * Email + password. `authorize` returning null is the only way to reject —
     * Auth.js turns that into a `CredentialsSignin` error, and deliberately
     * does not let the reason through to the client, so the form says one thing
     * for a bad password and an unknown address alike.
     */
    Credentials({
      credentials: { email: { type: "email" }, password: { type: "password" } },
      authorize: (credentials) => verifyCredentials(credentials),
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    /**
     * Under the JWT strategy @auth/core builds the session user from the token
     * as `{ name, email, image }` and nothing else — no `id`. Auth.js does put
     * the user id on the standard `sub` claim at sign-in, so copy it across, or
     * every `session.user.id` reader (createSong, createBundle) sees undefined
     * and treats a signed-in player as anonymous.
     */
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
