import { matchSectionLabel } from "@/lib/lyrics";

/**
 * Choosing which words to hide.
 *
 * The editor keeps the lyrics exactly as Genius gave them and holds the choice
 * separately, as a set of word ids. Placeholders are only written at save time
 * by `buildBlankedLyrics` — which means the same lyrics + the same ids always
 * produce the same `{{n}}` text, so the server can rebuild it from scratch and
 * never has to trust text the browser assembled.
 *
 * A word's id is its position, `line:offset`. Stable for a given lyrics string,
 * and meaningless against any other one — which is the point: change the song
 * and every id stops matching.
 */

// Latin + Polish letters and digits. Spelled out rather than using \p{L},
// which needs an ES2018 target — this project compiles to ES2017.
const LETTER = "A-Za-z0-9ĄĆĘŁŃÓŚŹŻąćęłńóśźż";
const WORD_RE = new RegExp(`[${LETTER}][${LETTER}'’-]*`, "g");

export type EditorToken =
  | { kind: "word"; id: string; value: string }
  /** The spaces and punctuation between words — never blankable. */
  | { kind: "gap"; value: string };

export type EditorLine =
  { kind: "section"; label: string } | { kind: "break" } | { kind: "line"; tokens: EditorToken[] };

export interface DraftBlank {
  index: number;
  answer: string;
  section: string | null;
}

/** A word's stable id within one lyrics string. */
export function wordId(line: number, offset: number): string {
  return `${line}:${offset}`;
}

/** Splits lyrics into lines of clickable words, for the editor to render. */
export function tokenizeForEditing(lyrics: string): EditorLine[] {
  return lyrics.split("\n").map((line, lineIndex): EditorLine => {
    const label = matchSectionLabel(line);
    if (label !== null) return { kind: "section", label };
    if (!line.trim()) return { kind: "break" };

    const tokens: EditorToken[] = [];
    let cursor = 0;

    for (const match of line.matchAll(WORD_RE)) {
      const start = match.index;
      if (start > cursor) tokens.push({ kind: "gap", value: line.slice(cursor, start) });
      tokens.push({ kind: "word", id: wordId(lineIndex, start), value: match[0] });
      cursor = start + match[0].length;
    }
    if (cursor < line.length) tokens.push({ kind: "gap", value: line.slice(cursor) });

    return { kind: "line", tokens };
  });
}

/**
 * Rewrites the lyrics so every chosen word becomes a `{{n}}` placeholder, and
 * returns the answers alongside. Indexes are handed out in reading order, so
 * they match the order the gaps appear in.
 *
 * Ids that match no word are ignored rather than treated as an error — they
 * can only come from a stale selection, and dropping them is what makes the
 * result depend on the lyrics alone.
 */
export function buildBlankedLyrics(
  lyrics: string,
  selectedIds: Iterable<string>
): { lyrics: string; blanks: DraftBlank[] } {
  const chosen = new Set(selectedIds);
  const blanks: DraftBlank[] = [];
  let section: string | null = null;
  let index = 0;

  const lines = lyrics.split("\n").map((line, lineIndex) => {
    const label = matchSectionLabel(line);
    if (label !== null) {
      section = label;
      return line;
    }

    let rewritten = "";
    let cursor = 0;

    for (const match of line.matchAll(WORD_RE)) {
      const start = match.index;
      if (!chosen.has(wordId(lineIndex, start))) continue;

      index += 1;
      rewritten += line.slice(cursor, start) + `{{${index}}}`;
      cursor = start + match[0].length;
      blanks.push({ index, answer: match[0], section });
    }

    return rewritten + line.slice(cursor);
  });

  return { lyrics: lines.join("\n"), blanks };
}
