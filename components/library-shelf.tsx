"use client";

import { useState } from "react";
import { useT } from "next-i18next/client";
import { LibraryCard } from "@/components/library-card";
import { SegmentedToggle } from "@/components/segmented-toggle";
import type { Library, LibraryMode } from "@/lib/library";

/**
 * Horizontally scrolling shelf of bundles or songs, with the bundles/songs
 * switch sitting underneath it.
 */

export function LibraryShelf({ library }: { library: Library }) {
  const { t } = useT();
  const [mode, setMode] = useState<LibraryMode>("bundles");

  const items = library[mode];

  return (
    <section className="surface-panel flex flex-col gap-3 p-4">
      <h2 className="text-subtitle">{t(`library.${mode}.heading`)}</h2>

      {items.length > 0 ? (
        <div className="shelf-scroller -mx-1 flex snap-x snap-mandatory gap-3 px-1 pt-1 pb-3">
          {items.map((item) => (
            <div key={item.id} className="snap-start">
              <LibraryCard
                title={item.title}
                meta={
                  mode === "bundles"
                    ? t("library.songCount", { count: item.songCount ?? 0 })
                    : (item.artist ?? "")
                }
                description={item.description}
                imageUrl={item.imageUrl}
                playLabel={t("library.play")}
              />
            </div>
          ))}
        </div>
      ) : (
        <p className="text-description py-8 text-center">
          {t(`library.${mode}.empty`)}
        </p>
      )}

      <SegmentedToggle
        size="sm"
        label={t("library.switchLabel")}
        value={mode}
        onChange={setMode}
        className="self-start"
        options={[
          { value: "bundles", label: t("library.bundles.tab") },
          { value: "songs", label: t("library.songs.tab") },
        ]}
      />
    </section>
  );
}

export default LibraryShelf;
