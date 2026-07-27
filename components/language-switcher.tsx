"use client";

import { useChangeLanguage, useT } from "next-i18next/client";
import { LangCodes } from "@/app/i18n/config";

export function LanguageSwitcher() {
  const { t, i18n } = useT();
  const changeLanguage = useChangeLanguage();

  return (
    <div className="flex items-center gap-2">
      <span className="text-gray-300 text-sm">{t("language.label")}:</span>
      {Object.values(LangCodes).map((lng) => (
        <button
          key={lng}
          onClick={() => changeLanguage(lng)}
          disabled={i18n.resolvedLanguage === lng}
          className="text-sm px-2 py-1 rounded-md bg-neutral-700 text-white disabled:opacity-50"
        >
          {t(`language.${lng}`)}
        </button>
      ))}
    </div>
  );
}
