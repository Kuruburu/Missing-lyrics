import type { I18nConfig } from "next-i18next/proxy";

export enum LangCodes {
  pl = "pl",
  en = "en",
}

const i18nConfig: I18nConfig = {
  supportedLngs: Object.values(LangCodes),
  fallbackLng: LangCodes.en,
  defaultNS: "translation",
  ns: ["translation"],
  // Language lives in a cookie / Accept-Language header, not in the URL.
  localeInPath: false,
  // Match "en" against "en-US", "pl" against "pl-PL", etc.
  nonExplicitSupportedLngs: true,
  // Works on all platforms including Vercel/serverless.
  resourceLoader: (language) => import(`./locales/${language}.json`),
};

export default i18nConfig;
