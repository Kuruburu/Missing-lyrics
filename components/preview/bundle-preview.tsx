"use client";

import { useState } from "react";
import { useT } from "next-i18next/client";
import { SetupRow } from "@/components/setup/setup-row";
import type { BundlePreview as Bundle } from "@/lib/preview";
import { SongPreviewPanel } from "./song-preview-panel";

/**
 * A bundle read side by side: its track list on the left, the lyrics of
 * whichever track is picked on the right.
 *
 * The list is the same row as the play line-up uses, minus the dragging — a
 * bundle's order is fixed, so there is nothing here to rearrange.
 */
export function BundlePreview({ bundle }: { bundle: Bundle }) {
  const { t } = useT();
  const [selectedId, setSelectedId] = useState<string | null>(bundle.songs[0]?.id ?? null);

  const selected = bundle.songs.find((song) => song.id === selectedId) ?? null;

  return (
    <div className="grid items-stretch gap-4 sm:gap-5 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      {/* The list stays first in the DOM — stacked on a phone you pick a song
          before you read it — and moves to the right column from lg up. */}
      <section className="surface-panel flex min-h-0 flex-col gap-4 p-4 sm:p-5 lg:order-2 lg:h-full">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-subtitle">{bundle.name}</h2>
          <span className="text-description tabular-nums">
            {t("library.songCount", { count: bundle.songs.length })}
          </span>
        </div>

        {bundle.description ? <p className="text-description">{bundle.description}</p> : null}

        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          {bundle.songs.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {bundle.songs.map((song, index) => (
                <SetupRow
                  key={song.id}
                  item={{
                    id: song.id,
                    title: song.title,
                    description: song.artist,
                    imageUrl: song.imageUrl,
                  }}
                  position={index + 1}
                  onSelect={() => setSelectedId(song.id)}
                  isSelected={song.id === selectedId}
                  // The picked row lifts off the stack the way a pressed
                  // button does, so it reads as the one being shown.
                  className={
                    song.id === selectedId ? "bg-white -translate-y-px shadow-[0_6px_0_0_var(--color-ink)]" : ""
                  }
                />
              ))}
            </ul>
          ) : (
            <div className="surface-slot flex min-h-40 flex-col items-center justify-center gap-1 p-6 text-center">
              <p className="text-label">{t("preview.bundleEmpty.title")}</p>
              <p className="text-description">{t("preview.bundleEmpty.hint")}</p>
            </div>
          )}
        </div>
      </section>

      <SongPreviewPanel song={selected} className="lg:order-1 lg:h-full" />
    </div>
  );
}

export default BundlePreview;
