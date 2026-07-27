import type { Metadata } from "next";
import { Fredoka, Geist_Mono, Inter, Nunito } from "next/font/google";
import { I18nProvider } from "next-i18next/client";
import "./globals.css";
import i18nConfig from "./i18n/config";
import { getResources, getT } from "./i18n/server";

/** Playful display face — titles, subtitles, labels. */
const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
});

/** Friendly body face — default copy and descriptions. */
const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin", "latin-ext"],
});

/** High-legibility face for lyrics. */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();

  return {
    title: t("app.title"),
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { i18n, lng } = await getT();
  const resources = getResources(i18n);

  return (
    <I18nProvider
      language={lng}
      resources={resources}
      supportedLngs={i18nConfig.supportedLngs}
      fallbackLng={i18nConfig.fallbackLng}
      defaultNS={i18nConfig.defaultNS}
    >
      <html
        lang={lng}
        className={`${fredoka.variable} ${nunito.variable} ${inter.variable} ${geistMono.variable} h-full antialiased`}
      >
        <body className="min-h-full flex flex-col bg-linear-to-tr from-primary to-secondary font-sans text-ink">
          {children}
        </body>

        <script src="https://accounts.google.com/gsi/client" async></script>
      </html>
    </I18nProvider>
  );
}
