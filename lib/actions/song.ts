"use server";

import {
  createSong,
  fetchGeniusLyrics,
  searchGenius,
  type CreateSongResult,
  type GeniusPick,
  type SongDraft,
} from "@/lib/create-song";

/**
 * Server actions for the create-a-song screen.
 *
 * This file may only export async functions — that is what "use server" means —
 * which is why it is separate from lib/create-song.ts.
 */

export async function searchGeniusAction(query: string): Promise<CreateSongResult<GeniusPick[]>> {
  return searchGenius(query);
}

export async function fetchGeniusLyricsAction(url: string): Promise<CreateSongResult<string>> {
  return fetchGeniusLyrics(url);
}

export async function createSongAction(draft: SongDraft): Promise<CreateSongResult<{ songId: string }>> {
  return createSong(draft);
}
