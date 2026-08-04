"use client";

import { useMemo, useState } from "react";
import { countBlanks, parseLyrics, type LyricsLine } from "@/lib/lyrics";
import type { SongPreview } from "@/lib/preview";

interface LyricsPreview {
  lines: LyricsLine[];
  /** How many gaps the song has, whether or not they are currently shown. */
  blankCount: number;
  /** True while the removed words are hidden behind gaps. */
  showBlanks: boolean;
  setShowBlanks: (showBlanks: boolean) => void;
}

/**
 * Everything a lyrics preview needs: the parsed lines, and whether the gaps
 * are covered or filled in.
 *
 * Parsing is memoised on the song, so flipping the switch only re-renders —
 * and the switch outlives a song change, which is what keeps the setting from
 * resetting every time you pick another track in a bundle.
 */
export function useLyricsPreview(song: SongPreview | null): LyricsPreview {
  const [showBlanks, setShowBlanks] = useState(true);

  const lines = useMemo(() => (song ? parseLyrics(song.lyrics, song.answers) : []), [song]);
  const blankCount = useMemo(() => countBlanks(lines), [lines]);

  return { lines, blankCount, showBlanks, setShowBlanks };
}
