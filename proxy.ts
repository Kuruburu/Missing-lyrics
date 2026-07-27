import { createProxy } from "next-i18next/proxy";
import i18nConfig from "@/app/i18n/config";
import { auth } from "@/lib/auth";

const i18nProxy = createProxy(i18nConfig);

// Auth.js populates `req.auth`, then the i18n proxy detects the language
// (cookie -> Accept-Language -> fallbackLng) and forwards it to Server
// Components via the x-i18next-current-language header.
export const proxy = auth((req) => i18nProxy(req));

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|assets|favicon.ico|sw.js|site.webmanifest).*)",
  ],
};
