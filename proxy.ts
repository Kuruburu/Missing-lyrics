import { NextResponse } from "next/server";
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "@/app/i18n/config";
import { auth } from "@/lib/auth";
import { safeRedirect } from "@/lib/safe-redirect";

const i18nProxy = createProxy(i18nConfig);

// Auth.js populates `req.auth`, then the i18n proxy detects the language
// (cookie -> Accept-Language -> fallbackLng) and forwards it to Server
// Components via the x-i18next-current-language header.
export const proxy = auth((req) => {
  // Bouncing an already-signed-in user off /login belongs here rather than in
  // the page. `app/loading.tsx` puts every segment behind a Suspense boundary,
  // so by the time a Server Component could call redirect() the response has
  // already started streaming and Next can only fall back to a <meta refresh>,
  // which shows the login form for a second before moving. From the proxy it is
  // a plain 307 with nothing rendered. Skipping i18n for this one response is
  // fine — there is no body to detect a language for, and the redirect target
  // goes through this proxy normally.
  if (req.auth && req.nextUrl.pathname === "/login") {
    return NextResponse.redirect(new URL(safeRedirect(req.nextUrl.searchParams.get("next")), req.nextUrl));
  }

  return i18nProxy(req);
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|assets|favicon.ico|sw.js|site.webmanifest).*)"],
};
