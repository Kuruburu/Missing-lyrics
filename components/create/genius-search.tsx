"use client";

import { useState, useTransition } from "react";
import { useT } from "next-i18next/client";
import { Button } from "@/components/button";
import { SearchInput } from "@/components/search-input";
import { SetupRow } from "@/components/setup/setup-row";
import { useGeniusSearch } from "@/hooks/use-genius-search";
import { fetchGeniusLyricsAction } from "@/lib/actions/song";
import type { CreateSongError, GeniusPick } from "@/lib/create-song";
import { useSongDraftActions, useSongDraftQuery } from "@/lib/stores/song-draft";

/**
 * Step one: find the track on Genius.
 *
 * Picking a hit fetches its lyrics before anything else happens — a song whose
 * page has no lyrics to scrape cannot be cut up, and finding that out here is
 * kinder than handing over an empty editor.
 */
export function GeniusSearch() {
  const { t } = useT();

  const query = useSongDraftQuery();
  const { setQuery, setSource } = useSongDraftActions();
  const { items, isSearching, error } = useGeniusSearch(query);

  const [pendingId, setPendingId] = useState<number | null>(null);
  const [pickError, setPickError] = useState<CreateSongError | null>(null);
  const [isFetching, startFetch] = useTransition();

  function choose(pick: GeniusPick) {
    setPendingId(pick.geniusId);
    setPickError(null);

    startFetch(async () => {
      const result = await fetchGeniusLyricsAction(pick.url);
      setPendingId(null);

      if (!result.ok) {
        setPickError(result.error);
        return;
      }

      setSource({
        title: pick.title,
        artist: pick.artist,
        imageUrl: pick.imageUrl,
        geniusUrl: pick.url,
        lyrics: result.data,
      });
    });
  }

  const shownError = pickError ?? error;

  return (
    <section className="surface-panel flex min-h-0 flex-1 flex-col gap-3 p-4 sm:p-5">
      <h2 className="text-subtitle">{t("create.search.title")}</h2>
      <p className="text-description">{t("create.search.hint")}</p>

      <SearchInput
        value={query}
        onChange={setQuery}
        placeholder={t("create.search.placeholder")}
        clearLabel={t("create.search.clear")}
      />

      {shownError ? <p className="text-description">{t(`create.errors.${shownError}`)}</p> : null}

      {items.length > 0 ? (
        <ul
          className={`flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1 transition-opacity duration-150 ${
            isSearching ? "opacity-50" : ""
          }`}
        >
          {items.map((pick) => (
            <SetupRow
              key={pick.geniusId}
              item={{
                id: String(pick.geniusId),
                title: pick.title,
                description: pick.artist,
                imageUrl: pick.imageUrl,
              }}
              actions={
                <Button size="sm" disabled={isFetching} onClick={() => choose(pick)}>
                  {pendingId === pick.geniusId ? t("create.search.loading") : t("create.search.choose")}
                </Button>
              }
            />
          ))}
        </ul>
      ) : (
        <p className="text-description flex min-h-0 flex-1 items-center justify-center py-8 text-center">
          {isSearching
            ? t("create.search.searching")
            : query.trim()
              ? t("create.search.empty", { query: query.trim() })
              : t("create.search.prompt")}
        </p>
      )}
    </section>
  );
}

export default GeniusSearch;
