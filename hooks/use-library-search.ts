"use client";

import { useEffect, useState, useTransition } from "react";
import { searchLibraryAction } from "@/lib/actions/library";
import type { LibraryItem, LibraryMode } from "@/lib/library";

/** How long typing has to pause before the database is asked. */
const DEBOUNCE_MS = 250;

interface LibrarySearch {
  items: LibraryItem[];
  isSearching: boolean;
}

/**
 * Queries the library in the database as `query` changes.
 *
 * `initial` is what the page server-rendered, and is what you get back while
 * the query is empty — so the picker paints instantly and only hits the
 * database once someone actually types.
 */
export function useLibrarySearch(mode: LibraryMode, query: string, initial: LibraryItem[]): LibrarySearch {
  const [results, setResults] = useState<LibraryItem[] | null>(null);
  const [isSearching, startSearch] = useTransition();

  const trimmed = query.trim();

  useEffect(() => {
    if (!trimmed) return;

    // Responses can land out of order — a slow "po" arriving after a fast
    // "pokaz" would overwrite the newer results — so anything from a
    // superseded run is dropped.
    let isCurrent = true;

    const timer = setTimeout(() => {
      startSearch(async () => {
        const found = await searchLibraryAction(mode, trimmed);
        if (isCurrent) setResults(found);
      });
    }, DEBOUNCE_MS);

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [mode, trimmed]);

  return {
    // Falling back to `initial` rather than an empty list keeps the previous
    // rows on screen until the first results arrive, instead of flashing
    // "nothing matches" between every keystroke and its response.
    items: trimmed ? (results ?? initial) : initial,
    isSearching,
  };
}
