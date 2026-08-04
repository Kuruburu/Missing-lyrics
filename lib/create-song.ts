import { getLyrics } from "genius-lyrics-api";
import { auth } from "@/lib/auth";
import { buildBlankedLyrics } from "@/lib/blanks";
import { searchSongs } from "@/lib/genius";
import { cleanScrapedLyrics } from "@/lib/lyrics";
import prisma from "@/lib/prisma";
import { buildSearchText } from "@/lib/search";

/**
 * Making a song out of a Genius track.
 *
 * Two different Genius surfaces are involved, because neither does both jobs:
 * the official API (`lib/genius.ts`) searches the catalogue but never returns
 * lyrics, and `genius-lyrics-api` scrapes the song page for the lyrics but has
 * no useful search of its own. So: search through the API, then hand the hit's
 * URL to the scraper.
 */

/** What the search offers, flattened to what the picker shows. */
export interface GeniusPick {
  geniusId: number;
  title: string;
  artist: string;
  imageUrl: string | null;
  url: string;
}

export type CreateSongError = "search-failed" | "lyrics-unavailable" | "unauthenticated" | "no-blanks" | "save-failed";

export type CreateSongResult<T> = { ok: true; data: T } | { ok: false; error: CreateSongError };

export interface SongDraft {
  title: string;
  artist: string;
  imageUrl: string | null;
  geniusUrl: string;
  /** The lyrics as fetched, with no placeholders in them. */
  lyrics: string;
  /** Word ids from `tokenizeForEditing`, as chosen in the editor. */
  blankIds: string[];
}

const SEARCH_LIMIT = 12;

/** Genius search, narrowed to song hits. */
export async function searchGenius(query: string): Promise<CreateSongResult<GeniusPick[]>> {
  if (!query.trim()) return { ok: true, data: [] };

  try {
    const response = await searchSongs(query, { perPage: SEARCH_LIMIT });

    const picks = response.hits
      .filter((hit) => hit.type === "song")
      .map((hit) => ({
        geniusId: hit.result.id,
        title: hit.result.title,
        artist: hit.result.artist_names || hit.result.primary_artist.name,
        imageUrl: hit.result.song_art_image_thumbnail_url || hit.result.song_art_image_url || null,
        url: hit.result.url,
      }));

    return { ok: true, data: picks };
  } catch (error) {
    // Credentials and rate limits both land here, and both need saying out
    // loud — an empty result would read as "no such song".
    console.error("Genius search failed", error);
    return { ok: false, error: "search-failed" };
  }
}

/**
 * Scrapes the lyrics off a Genius song page. Resolves to an error rather than
 * empty text when the page has no lyrics container — plenty of Genius pages
 * (instrumentals, unreleased tracks) genuinely have none.
 */
export async function fetchGeniusLyrics(url: string): Promise<CreateSongResult<string>> {
  try {
    const raw = await getLyrics(url);
    const lyrics = raw ? cleanScrapedLyrics(raw) : "";

    if (!lyrics) return { ok: false, error: "lyrics-unavailable" };
    return { ok: true, data: lyrics };
  } catch (error) {
    // genius-lyrics-api rejects with plain strings, not Errors.
    console.error("Genius lyrics fetch failed", error);
    return { ok: false, error: "lyrics-unavailable" };
  }
}

/**
 * Saves a draft as a Song plus its Blank rows.
 *
 * The placeholders are rebuilt here from the untouched lyrics and the chosen
 * word ids, so what gets stored never depends on text the browser assembled.
 *
 * `geniusId` is deliberately left null: it is unique on Song, and the whole
 * point of this screen is that several people can cut the same track up
 * differently. The Genius URL is kept for attribution.
 */
export async function createSong(draft: SongDraft): Promise<CreateSongResult<{ songId: string }>> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { ok: false, error: "unauthenticated" };

  const { lyrics, blanks } = buildBlankedLyrics(draft.lyrics, draft.blankIds);
  if (blanks.length === 0) return { ok: false, error: "no-blanks" };

  try {
    const song = await prisma.song.create({
      data: {
        title: draft.title,
        artist: draft.artist,
        lyrics,
        thumbnailUrl: draft.imageUrl,
        geniusUrl: draft.geniusUrl,
        // Without this the row is invisible to every search — see AGENTS.md.
        searchText: buildSearchText(draft.title, draft.artist),
        createdById: userId,
        blanks: { create: blanks },
      },
      select: { id: true },
    });

    return { ok: true, data: { songId: song.id } };
  } catch (error) {
    console.error("Failed to save a song", error);
    return { ok: false, error: "save-failed" };
  }
}
