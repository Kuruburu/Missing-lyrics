import "dotenv/config";
import { pathToFileURL } from "node:url";
import prisma from "../lib/prisma";
import { buildSearchText } from "../lib/search";
import { RAW_SONGS, type RawGeniusSong } from "./seed-data";

/**
 * Seeds songs, blanks and bundles from the raw genius-lyrics-api payloads in
 * ./seed-data.ts.
 *
 * Idempotent: every row uses a deterministic id (or the unique geniusId), so
 * re-running updates in place rather than duplicating. Blanks and bundle
 * entries are rebuilt on each run, so editing seed-data.ts and re-seeding
 * always converges.
 *
 * Run with `pnpm db:seed`.
 */

const CURATOR_ID = "seed-user-curator";
/** Roughly how many words to blank out per song. */
const BLANKS_PER_SONG = 12;
/** Mirrors the "up to 10 songs" rule documented on the Bundle model. */
const MAX_SONGS_PER_BUNDLE = 10;

// Latin + Polish letters. Spelled out rather than using \p{L}, which needs an
// ES2018 target — this project compiles to ES2017.
const LETTER = "A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż";
const WORD_RE = new RegExp(`[${LETTER}][${LETTER}'’-]*`, "g");
const SECTION_RE = /^\[([^\]]+)\]$/;

interface ParsedBlank {
  index: number;
  answer: string;
  section: string | null;
}

/**
 * Removes the page furniture genius-lyrics-api scrapes along with the lyrics:
 * a leading "<n> Contributors<Title> Lyrics" run-on, Genius's "You might also
 * like" interstitial, and the trailing "<n>Embed" counter.
 */
function stripScrapeArtifacts(lyrics: string): string {
  return lyrics
    .replace(new RegExp(`^\\d+\\s*Contributors?.*?\\bLyrics`), "")
    .replace(/You might also like/g, "")
    .replace(/\d*Embed\s*$/, "")
    .trim();
}

/** "ZEMSTA by Rusina (Ft. Bary & vkie)" -> title + artist. */
function splitTitle(fullTitle: string): { title: string; artist: string } {
  // Split on the LAST " by " so titles containing "by" survive intact.
  const at = fullTitle.lastIndexOf(" by ");
  if (at === -1) return { title: fullTitle.trim(), artist: "Unknown" };
  return {
    title: fullTitle.slice(0, at).trim(),
    artist: fullTitle.slice(at + 4).trim(),
  };
}

/** Character-wise parenthesis depth, used to skip ad-libs like "(Muah)". */
function parenDepths(line: string): number[] {
  let depth = 0;
  return [...line].map((char) => {
    if (char === "(") depth += 1;
    const current = depth;
    if (char === ")") depth = Math.max(0, depth - 1);
    return current;
  });
}

/**
 * Words that are too common to make an interesting blank — guessing "siebie"
 * from context is neither hard nor fun. Extend freely.
 */
const STOPWORDS = new Set([
  "będę",
  "będzie",
  "chcę",
  "ciebie",
  "czego",
  "dalej",
  "jest",
  "jestem",
  "jesteś",
  "kiedy",
  "które",
  "który",
  "kurwa",
  "mnie",
  "moje",
  "może",
  "można",
  "nawet",
  "nich",
  "niego",
  "przez",
  "siebie",
  "sobie",
  "swoje",
  "tego",
  "tylko",
  "wiem",
  "yeah",
  "yeah-yeah",
]);

/** A word is only worth hiding if it's substantial and not an ad-lib. */
function isGuessable(word: string): boolean {
  if (word.length < 4) return false;
  if (word.includes("-")) return false; // "A-a-a-a-a"
  if (STOPWORDS.has(word.toLowerCase())) return false;
  // "Haaa", "Mmmmm" — a real word has some variety.
  return new Set(word.toLowerCase()).size >= 3;
}

/**
 * Rewrites lyrics so selected words become {{n}} placeholders, and returns the
 * answers alongside. Blanks land on line-final words — those are the rhymes,
 * so they're the satisfying ones to guess.
 *
 * Selection is a fixed stride offset by the song's Genius id: deterministic
 * across runs (so re-seeding is stable) but positioned differently per song.
 */
function blankOutLyrics(lyrics: string, geniusId: number): { lyrics: string; blanks: ParsedBlank[] } {
  const lines = lyrics.split("\n");
  const sections: (string | null)[] = [];
  let currentSection: string | null = null;

  // One candidate per line: the last guessable word outside any parentheses.
  const candidates: {
    line: number;
    start: number;
    end: number;
    word: string;
  }[] = [];

  lines.forEach((line, lineIndex) => {
    const sectionMatch = line.trim().match(SECTION_RE);
    if (sectionMatch) {
      // "[Refren: Rusina]" -> "Refren"; "[Zwrotka 1]" -> "Zwrotka 1".
      currentSection = sectionMatch[1].split(":")[0].trim();
      sections[lineIndex] = currentSection;
      return;
    }
    sections[lineIndex] = currentSection;
    if (!line.trim()) return;

    const depths = parenDepths(line);
    let best: { start: number; end: number; word: string } | null = null;
    for (const match of line.matchAll(WORD_RE)) {
      const start = match.index;
      if (depths[start] > 0) continue; // inside "(...)"
      if (!isGuessable(match[0])) continue;
      best = { start, end: start + match[0].length, word: match[0] };
    }
    if (best) candidates.push({ line: lineIndex, ...best });
  });

  const stride = Math.max(1, Math.floor(candidates.length / BLANKS_PER_SONG));
  const offset = candidates.length ? geniusId % stride : 0;
  const chosen = candidates.filter((_, i) => i >= offset && (i - offset) % stride === 0);

  const blanks: ParsedBlank[] = [];
  const output = [...lines];
  chosen.forEach((candidate, i) => {
    const index = i + 1;
    const line = output[candidate.line];
    output[candidate.line] = line.slice(0, candidate.start) + `{{${index}}}` + line.slice(candidate.end);
    blanks.push({
      index,
      answer: candidate.word,
      section: sections[candidate.line] ?? null,
    });
  });

  return { lyrics: output.join("\n"), blanks };
}

/** Exported so the transform can be inspected without touching the database. */
export function prepareSong(raw: RawGeniusSong) {
  const cleaned = stripScrapeArtifacts(raw.lyrics)
    // Polish Genius pages open with a `[Tekst piosenki "X"]` banner that isn't
    // a real section.
    .replace(/^\[Tekst piosenki[^\]]*\]\n*/i, "")
    .trim();
  const { title, artist } = splitTitle(raw.title);
  const { lyrics, blanks } = blankOutLyrics(cleaned, raw.id);
  return { title, artist, lyrics, blanks };
}

const BUNDLES = [
  {
    id: "seed-bundle-polski-rap",
    name: "Polski rap",
    description: "Wszystkie utwory z seeda — na rozgrzewkę.",
    isPublished: true,
    geniusIds: RAW_SONGS.map((song) => song.id),
  },
  {
    id: "seed-bundle-vkie",
    name: "vkie i przyjaciele",
    description: "Zwrotki vkie — od INTRO po ZEMSTĘ.",
    isPublished: true,
    geniusIds: [10214447, 9945939, 7921427],
  },
  {
    id: "seed-bundle-pustelnik",
    name: "Pustelnik",
    description: "Szkic paczki — jeszcze nieopublikowany.",
    isPublished: false,
    geniusIds: [13434563, 13727707],
  },
];

async function main() {
  const curator = await prisma.user.upsert({
    where: { id: CURATOR_ID },
    update: {},
    create: {
      id: CURATOR_ID,
      name: "Seed Curator",
      email: "curator@seed.local",
    },
  });

  const songIdByGeniusId = new Map<number, string>();

  for (const raw of RAW_SONGS) {
    const { title, artist, lyrics, blanks } = prepareSong(raw);

    const song = await prisma.song.upsert({
      where: { geniusId: raw.id },
      update: {
        title,
        artist,
        lyrics,
        thumbnailUrl: raw.albumArt,
        geniusUrl: raw.url,
        searchText: buildSearchText(title, artist),
      },
      create: {
        id: `seed-song-${raw.id}`,
        geniusId: raw.id,
        title,
        artist,
        lyrics,
        thumbnailUrl: raw.albumArt,
        geniusUrl: raw.url,
        searchText: buildSearchText(title, artist),
        createdById: curator.id,
      },
    });

    // Rebuild blanks so edits to seed-data.ts always take effect.
    await prisma.blank.deleteMany({ where: { songId: song.id } });
    await prisma.blank.createMany({
      data: blanks.map((blank) => ({ ...blank, songId: song.id })),
    });

    songIdByGeniusId.set(raw.id, song.id);
    console.log(`  song "${title}" — ${artist} (${blanks.length} blanks)`);
  }

  for (const bundle of BUNDLES) {
    if (bundle.geniusIds.length > MAX_SONGS_PER_BUNDLE) {
      throw new Error(`Bundle "${bundle.name}" has ${bundle.geniusIds.length} songs, max is ${MAX_SONGS_PER_BUNDLE}`);
    }

    const created = await prisma.bundle.upsert({
      where: { id: bundle.id },
      update: {
        name: bundle.name,
        description: bundle.description,
        isPublished: bundle.isPublished,
        searchText: buildSearchText(bundle.name, bundle.description),
      },
      create: {
        id: bundle.id,
        name: bundle.name,
        description: bundle.description,
        isPublished: bundle.isPublished,
        searchText: buildSearchText(bundle.name, bundle.description),
        createdById: curator.id,
      },
    });

    // Delete-then-recreate: `order` is unique per bundle, so shuffling songs in
    // place would collide with the rows still holding those positions.
    await prisma.bundleSong.deleteMany({ where: { bundleId: created.id } });
    await prisma.bundleSong.createMany({
      data: bundle.geniusIds.map((geniusId, i) => {
        const songId = songIdByGeniusId.get(geniusId);
        if (!songId) {
          throw new Error(`Bundle "${bundle.name}" references unknown geniusId ${geniusId}`);
        }
        return { bundleId: created.id, songId, order: i + 1 };
      }),
    });

    const state = bundle.isPublished ? "published" : "draft";
    console.log(`  bundle "${bundle.name}" — ${bundle.geniusIds.length} songs (${state})`);
  }

  console.log(`\nSeeded ${RAW_SONGS.length} songs and ${BUNDLES.length} bundles.`);
}

// Only seed when run as a script, so importing prepareSong (for a test or a
// one-off inspection) doesn't quietly write to the database.
const invokedDirectly = !!process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  main()
    .catch((error) => {
      console.error(error);
      process.exit(1);
    })
    .finally(() => prisma.$disconnect());
}
