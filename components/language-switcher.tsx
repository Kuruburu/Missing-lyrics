"use client";

import { useChangeLanguage, useT } from "next-i18next/client";
import { SegmentedToggle } from "@/components/segmented-toggle";
import i18nConfig, { LangCodes } from "@/app/i18n/config";

export function LanguageSwitcher() {
  const { t, i18n } = useT();
  const changeLanguage = useChangeLanguage();
  const current = String(
    i18n.resolvedLanguage ?? i18nConfig.fallbackLng,
  ) as LangCodes;

  return (
    <SegmentedToggle
      size="sm"
      label={t("language.label")}
      value={current}
      onChange={changeLanguage}
      options={Object.values(LangCodes).map((lng) => ({
        value: lng,
        label: t(`language.${lng}`),
      }))}
    />
  );
}
