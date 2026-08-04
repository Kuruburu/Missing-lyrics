"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useT } from "next-i18next/client";
import { Button } from "@/components/button";
import { LyricsView } from "@/components/preview/lyrics-view";
import { Switch } from "@/components/switch";
import { createSongAction } from "@/lib/actions/song";
import { buildBlankedLyrics, tokenizeForEditing } from "@/lib/blanks";
import type { CreateSongError } from "@/lib/create-song";
import { parseLyrics } from "@/lib/lyrics";
import {
  useSongDraftActions,
  useSongDraftBlankIds,
  useSongDraftIsMarking,
  type DraftSource,
} from "@/lib/stores/song-draft";

/**
 * Step two: click the words to take out.
 *
 * Every word is its own button, which is what makes a plain left click enough
 * to blank one — no text selection to interpret, and the same click keyboard
 * users get for free.
 *
 * The switch in the corner turns marking off, and what is left is the song as
 * a player meets it: rendered by <LyricsView>, the very component the preview
 * screens use, so the preview cannot drift from the real thing.
 */
export function BlankEditor({ source }: { source: DraftSource }) {
  const { t } = useT();
  const router = useRouter();

  const blankIds = useSongDraftBlankIds();
  const isMarking = useSongDraftIsMarking();
  const { toggleBlank, clearBlanks, clearSource, setMarking, reset } = useSongDraftActions();

  const [error, setError] = useState<CreateSongError | null>(null);
  const [isSaving, startSave] = useTransition();

  const lines = useMemo(() => tokenizeForEditing(source.lyrics), [source.lyrics]);
  const selected = useMemo(() => new Set(blankIds), [blankIds]);

  // Marking off shows the song the way it will be stored and played, which
  // means running the draft through the same build the server will run.
  const preview = useMemo(() => {
    if (isMarking) return null;

    const built = buildBlankedLyrics(source.lyrics, blankIds);
    const answers = Object.fromEntries(built.blanks.map((blank) => [blank.index, blank.answer]));
    return parseLyrics(built.lyrics, answers);
  }, [isMarking, source.lyrics, blankIds]);

  function handleSave() {
    setError(null);

    startSave(async () => {
      const result = await createSongAction({
        title: source.title,
        artist: source.artist,
        imageUrl: source.imageUrl,
        geniusUrl: source.geniusUrl,
        lyrics: source.lyrics,
        blankIds,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      reset();
      router.push(`/songs/${result.data.songId}`);
    });
  }

  return (
    <section className="surface-panel flex min-h-0 flex-1 flex-col gap-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border-2 border-ink bg-linear-to-br from-action-from to-action-to">
            {source.imageUrl ? (
              <Image src={source.imageUrl} alt="" fill sizes="56px" className="object-cover" />
            ) : (
              <span aria-hidden className="text-subtitle absolute inset-0 flex items-center justify-center">
                ♪
              </span>
            )}
          </div>

          <div className="min-w-0">
            <p className="text-subtitle truncate">{source.title}</p>
            <p className="text-description truncate">{source.artist}</p>
          </div>
        </div>

        <Switch
          className="sm:w-64"
          checked={isMarking}
          onChange={setMarking}
          label={t("create.marking.label")}
          description={t("create.marking.count", { count: blankIds.length })}
        />
      </div>

      <p className="text-description">{isMarking ? t("create.marking.hint") : t("create.preview.hint")}</p>

      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        {isMarking ? (
          <div className="flex flex-col gap-1">
            {lines.map((line, lineIndex) => {
              if (line.kind === "break") return <span key={lineIndex} className="h-4" />;

              if (line.kind === "section") {
                return (
                  <p key={lineIndex} className="text-label mt-3 first:mt-0">
                    {line.label}
                  </p>
                );
              }

              return (
                <p key={lineIndex} className="text-lyrics">
                  {line.tokens.map((token, tokenIndex) => {
                    if (token.kind === "gap") return <span key={tokenIndex}>{token.value}</span>;

                    const isBlank = selected.has(token.id);

                    return (
                      <button
                        key={tokenIndex}
                        type="button"
                        aria-pressed={isBlank}
                        onClick={() => toggleBlank(token.id)}
                        className={`text-lyrics rounded-md px-0.5 transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink ${
                          isBlank ? "bg-action-from/70 underline decoration-2" : "hover:bg-white/70"
                        }`}
                      >
                        {token.value}
                      </button>
                    );
                  })}
                </p>
              );
            })}
          </div>
        ) : (
          <LyricsView lines={preview ?? []} showBlanks blankLabel={t("preview.blank")} />
        )}
      </div>

      {error ? <p className="text-description">{t(`create.errors.${error}`)}</p> : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button size="lg" disabled={blankIds.length === 0 || isSaving} onClick={handleSave}>
          {isSaving ? t("create.saving") : t("create.save")}
        </Button>

        <Button variant="secondary" onClick={clearBlanks} disabled={blankIds.length === 0 || isSaving}>
          {t("create.clearBlanks")}
        </Button>

        <Button variant="ghost" onClick={clearSource} disabled={isSaving}>
          {t("create.changeSong")}
        </Button>
      </div>
    </section>
  );
}

export default BlankEditor;
