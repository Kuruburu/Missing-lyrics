/**
 * Turning stored lyrics into something renderable.
 *
 * Lyrics are kept as plain text carrying `{{n}}` where a word was removed, with
 * `[Section]` headers between the parts. Parsing that is pure string work with
 * no database in it, so both the server and the browser can do it — which is
 * what lets a preview re-render on a toggle without a round trip.
 */

/** "[Refren: Rusina]" — matches how prisma/seed.ts labels sections. */
const SECTION_RE = /^\[([^\]]+)\]$/;

/**
 * A line's section label, or null when it is not a header.
 * "[Refren: Rusina]" -> "Refren", matching Blank.section.
 */
export function matchSectionLabel(line: string): string | null {
  const header = line.trim().match(SECTION_RE);
  return header ? header[1].split(":")[0].trim() : null;
}

/**
 * Removes the page furniture that comes along with scraped lyrics: the leading
 * "<n> Contributors<Title> Lyrics" run-on, the Polish `[Tekst piosenki "X"]`
 * banner (which is not a real section), Genius's "You might also like"
 * interstitial, and the trailing "<n>Embed" counter.
 */
export function cleanScrapedLyrics(lyrics: string): string {
  return lyrics
    .replace(new RegExp(`^\\d+\\s*Contributors?.*?\\bLyrics`), "")
    .replace(/You might also like/g, "")
    .replace(/\d*Embed\s*$/, "")
    .trim()
    .replace(/^\[Tekst piosenki[^\]]*\]\n*/i, "")
    .trim();
}

/** Splits a line into text and {{n}} markers, keeping both. */
const TOKEN_RE = /(\{\{\d+\}\})/;
const INDEX_RE = /^\{\{(\d+)\}\}$/;

export type LyricsToken =
  | { kind: "text"; value: string }
  /** `answer` is null when the song has no Blank row for that index. */
  | { kind: "blank"; index: number; answer: string | null };

export type LyricsLine =
  | { kind: "section"; label: string }
  /** An empty line — the gap between two stanzas. */
  | { kind: "break" }
  | { kind: "line"; tokens: LyricsToken[] };

/**
 * Parses the whole of a song's lyrics, resolving every `{{n}}` against
 * `answers` so the caller can show either the gap or the word that was there.
 */
export function parseLyrics(lyrics: string, answers: Record<number, string>): LyricsLine[] {
  return lyrics.split("\n").map((line) => {
    const label = matchSectionLabel(line);
    if (label !== null) return { kind: "section", label };

    if (!line.trim()) return { kind: "break" };

    const tokens = line
      .split(TOKEN_RE)
      .filter((token) => token !== "")
      .map((token): LyricsToken => {
        const marker = token.match(INDEX_RE);
        if (!marker) return { kind: "text", value: token };

        const index = Number(marker[1]);
        return { kind: "blank", index, answer: answers[index] ?? null };
      });

    return { kind: "line", tokens };
  });
}

/** How many gaps the lyrics hold. */
export function countBlanks(lines: LyricsLine[]): number {
  return lines.reduce(
    (total, line) =>
      line.kind === "line" ? total + line.tokens.filter((token) => token.kind === "blank").length : total,
    0
  );
}
