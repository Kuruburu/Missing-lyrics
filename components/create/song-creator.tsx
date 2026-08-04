"use client";

import { useSongDraftSource } from "@/lib/stores/song-draft";
import { BlankEditor } from "./blank-editor";
import { GeniusSearch } from "./genius-search";

/**
 * The create-a-song flow: find the track, then cut it up.
 *
 * One step at a time rather than two columns — the editor wants the whole
 * width, and once a song is picked the search has nothing left to say.
 */
export function SongCreator() {
  const source = useSongDraftSource();

  return source ? <BlankEditor source={source} /> : <GeniusSearch />;
}

export default SongCreator;
