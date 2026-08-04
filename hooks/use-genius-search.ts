"use client";

import { useEffect, useState, useTransition } from "react";
import { searchGeniusAction } from "@/lib/actions/song";
import type { CreateSongError, GeniusPick } from "@/lib/create-song";

/** Genius is a remote API, so give typing longer to settle than a local search. */
const DEBOUNCE_MS = 400;

interface GeniusSearch {
  items: GeniusPick[];
  isSearching: boolean;
  error: CreateSongError | null;
}

/**
 * Searches Genius as `query` changes.
 *
 * Same shape as `useLibrarySearch`, but this one surfaces its failures: the
 * library degrades to "nothing here" when the database is unhappy, whereas a
 * Genius outage or a bad token has to be told apart from "no such song".
 */
export function useGeniusSearch(query: string): GeniusSearch {
  const [items, setItems] = useState<GeniusPick[]>([]);
  const [error, setError] = useState<CreateSongError | null>(null);
  const [isSearching, startSearch] = useTransition();

  const trimmed = query.trim();

  useEffect(() => {
    // An empty box is handled by what this hook returns, not by clearing the
    // state here — a setState straight out of an effect only buys a second
    // render of the same thing.
    if (!trimmed) return;

    // Responses can land out of order — a slow "po" arriving after a fast
    // "pokaz" would overwrite the newer results — so anything from a
    // superseded run is dropped.
    let isCurrent = true;

    const timer = setTimeout(() => {
      startSearch(async () => {
        const result = await searchGeniusAction(trimmed);
        if (!isCurrent) return;

        if (result.ok) {
          setItems(result.data);
          setError(null);
        } else {
          setItems([]);
          setError(result.error);
        }
      });
    }, DEBOUNCE_MS);

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [trimmed]);

  // Clearing the box drops back to nothing at all, rather than leaving the
  // previous song's hits sitting under an empty search.
  return {
    items: trimmed ? items : [],
    isSearching,
    error: trimmed ? error : null,
  };
}
