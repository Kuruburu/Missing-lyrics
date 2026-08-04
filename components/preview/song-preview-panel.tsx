"use client";

import Image from "next/image";
import { useT } from "next-i18next/client";
import { Switch } from "@/components/switch";
import { useLyricsPreview } from "@/hooks/use-lyrics-preview";
import type { SongPreview } from "@/lib/preview";
import { LyricsView } from "./lyrics-view";

/**
 * One song, read end to end: its header, a switch for the gaps, and the lyrics.
 *
 * Both preview screens use this — the song page renders it on its own, the
 * bundle page swaps the `song` prop as you pick from the list. Swapping rather
 * than remounting is deliberate: the switch keeps its setting across songs.
 */
export function SongPreviewPanel({ song, className = "" }: { song: SongPreview | null; className?: string }) {
  const { t } = useT();
  const { lines, blankCount, showBlanks, setShowBlanks } = useLyricsPreview(song);

  if (!song) {
    return (
      <section
        className={`surface-panel flex min-h-0 flex-col items-center justify-center gap-1 p-8 text-center ${className}`}
      >
        <p className="text-label">{t("preview.empty.title")}</p>
        <p className="text-description">{t("preview.empty.hint")}</p>
      </section>
    );
  }

  return (
    <section className={`surface-panel flex min-h-0 flex-col gap-4 p-4 sm:p-5 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border-2 border-ink bg-linear-to-br from-action-from to-action-to">
            {song.imageUrl ? (
              <Image src={song.imageUrl} alt="" fill sizes="56px" className="object-cover" />
            ) : (
              <span aria-hidden className="text-subtitle absolute inset-0 flex items-center justify-center">
                ♪
              </span>
            )}
          </div>

          <div className="min-w-0">
            <p className="text-subtitle truncate">{song.title}</p>
            <p className="text-description truncate">{song.artist}</p>
          </div>
        </div>

        <Switch
          className="sm:w-64"
          checked={showBlanks}
          onChange={setShowBlanks}
          label={t("preview.showBlanks.label")}
          description={t("preview.blankCount", { count: blankCount })}
        />
      </div>

      {/* The lyrics absorb the frame's spare height and scroll on their own,
          so the header and the switch stay put while you read.

          Keyed on the song so picking another one in a bundle mounts a fresh
          scroller and starts at the top — the panel itself deliberately does
          not remount, which is what keeps the switch's setting, but that also
          means this element would otherwise hold on to its scroll position.
          Flipping the switch leaves the key alone, so reading position
          survives a toggle. */}
      <div key={song.id} className="min-h-0 flex-1 overflow-y-auto pr-1">
        {song.lyrics.trim() ? (
          <LyricsView lines={lines} showBlanks={showBlanks} blankLabel={t("preview.blank")} />
        ) : (
          <p className="text-description py-8 text-center">{t("preview.noLyrics")}</p>
        )}
      </div>
    </section>
  );
}

export default SongPreviewPanel;
