import { matchSectionLabel } from "@/lib/lyrics";
import prisma from "@/lib/prisma";
import { normalizeForSearch } from "@/lib/search";

/**
 * Building and marking rounds.
 *
 * A round is one part of one song — a chorus, a verse — chosen from the parts
 * that actually contain blanks. Answers never leave this module until the
 * player has committed a guess: `GameRound` deliberately carries the blanks'
 * positions but not what goes in them, so they cannot be read out of the page
 * source.
 */

/** The {{n}} markers the seeder leaves where a word was removed. */
const PLACEHOLDER_RE = /\{\{(\d+)\}\}/g;

export interface GameRound {
  songId: string;
  title: string;
  artist: string;
  imageUrl: string | null;
  /** Section label, e.g. "Refren". Null for lyrics with no header. */
  section: string | null;
  /** The part's lines, still carrying {{n}} where the words were. */
  text: string;
  /** Every placeholder in `text`, in the order it appears. */
  blankIndexes: number[];
}

/** How much of each song a round covers. */
export interface RoundOptions {
  /** True plays the song end to end instead of one of its parts. */
  fullSong?: boolean;
}

/** Where a game's songs come from — a hand-picked set, or a bundle. */
export type StartGameInput = ({ mode: "songs"; songIds: string[] } | { mode: "bundle"; bundleId: string }) &
  RoundOptions;

export interface BlankResult {
  index: number;
  guess: string;
  answer: string;
  isCorrect: boolean;
}

export interface RoundResult {
  songId: string;
  blanks: BlankResult[];
  /** One point per gap filled correctly. */
  score: number;
  /** Points that were on the table this round. */
  total: number;
}

/** Splits lyrics on their [Section] headers. */
export function splitIntoParts(lyrics: string): { section: string | null; text: string }[] {
  const parts: { section: string | null; lines: string[] }[] = [];
  let current: { section: string | null; lines: string[] } = { section: null, lines: [] };

  const flush = () => {
    if (current.lines.some((line) => line.trim())) parts.push(current);
  };

  for (const line of lyrics.split("\n")) {
    const section = matchSectionLabel(line);
    if (section !== null) {
      flush();
      current = { section, lines: [] };
      continue;
    }
    current.lines.push(line);
  }
  flush();

  return parts.map((part) => ({ section: part.section, text: part.lines.join("\n").trim() }));
}

function placeholderIndexes(text: string): number[] {
  return [...text.matchAll(PLACEHOLDER_RE)].map((match) => Number(match[1]));
}

/** One part at random out of those with at least one blank in them. */
function pickPlayablePart(parts: { section: string | null; text: string }[]) {
  const playable = parts.filter((part) => placeholderIndexes(part.text).length > 0);
  if (playable.length === 0) return null;
  return playable[Math.floor(Math.random() * playable.length)];
}

function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Shuffles the songs, then picks one playable part from each — a part being
 * playable when it has at least one blank in it. A song whose lyrics have no
 * blanks at all is dropped rather than played as an empty round.
 *
 * With `fullSong`, a round is the whole song instead: every gap it has, in one
 * sitting, with its `[Section]` headers left in the text so the parts stay
 * told apart on screen.
 */
export async function buildRounds(songIds: string[], { fullSong = false }: RoundOptions = {}): Promise<GameRound[]> {
  if (songIds.length === 0) return [];

  const songs = await prisma.song.findMany({
    where: { id: { in: songIds } },
    select: { id: true, title: true, artist: true, thumbnailUrl: true, lyrics: true },
  });

  const rounds: GameRound[] = [];

  for (const song of shuffle(songs)) {
    const whole = song.lyrics.trim();

    // Same rule either way: no blanks, no round.
    const part = fullSong ? { section: null, text: whole } : pickPlayablePart(splitIntoParts(song.lyrics));
    if (!part || placeholderIndexes(part.text).length === 0) continue;

    rounds.push({
      songId: song.id,
      title: song.title,
      artist: song.artist,
      imageUrl: song.thumbnailUrl,
      section: part.section,
      text: part.text,
      blankIndexes: placeholderIndexes(part.text),
    });
  }

  return rounds;
}

/** The songs a bundle holds, in playing order. */
export async function bundleSongIds(bundleId: string): Promise<string[]> {
  const rows = await prisma.bundleSong.findMany({
    where: { bundleId },
    orderBy: { order: "asc" },
    select: { songId: true },
  });
  return rows.map((row) => row.songId);
}

/**
 * Lenient on purpose: a round should not be lost to a capital letter or a
 * missing ż. Curly apostrophes are folded too, since lyrics use one and
 * keyboards produce the other.
 */
function isAnswerCorrect(guess: string, answer: string): boolean {
  const fold = (value: string) => normalizeForSearch(value.replace(/[’‘]/g, "'").trim());
  return fold(guess) === fold(answer) && guess.trim() !== "";
}

/**
 * Marks one round. `guesses` is keyed by blank index — the client sends an
 * entry for every gap it showed, empty ones included, so an unfilled gap
 * counts against the total rather than vanishing from it.
 */
export async function checkRound(songId: string, guesses: Record<string, string>): Promise<RoundResult> {
  const indexes = Object.keys(guesses)
    .map(Number)
    .filter((index) => Number.isInteger(index));

  const blanks = await prisma.blank.findMany({
    where: { songId, index: { in: indexes } },
    orderBy: { index: "asc" },
    select: { index: true, answer: true },
  });

  const results: BlankResult[] = blanks.map((blank) => {
    const guess = guesses[String(blank.index)] ?? "";
    return {
      index: blank.index,
      guess: guess.trim(),
      answer: blank.answer,
      isCorrect: isAnswerCorrect(guess, blank.answer),
    };
  });

  return {
    songId,
    blanks: results,
    score: results.filter((result) => result.isCorrect).length,
    total: results.length,
  };
}
