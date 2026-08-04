"use client";

import { useT } from "next-i18next/client";
import { Button } from "@/components/button";
import { SearchInput } from "@/components/search-input";
import { useLibrarySearch } from "@/hooks/use-library-search";
import type { Library, LibraryItem } from "@/lib/library";
import {
  MAX_SONGS,
  useGameSetupActions,
  useGameSetupBundle,
  useGameSetupMode,
  useGameSetupQuery,
  useGameSetupSongs,
  type SetupItem,
} from "@/lib/stores/game-setup";
import { SetupRow } from "./setup-row";

export function SetupPicker({ library }: { library: Library }) {
  const { t } = useT();

  const mode = useGameSetupMode();
  const query = useGameSetupQuery();
  const { addSong, selectBundle, setQuery } = useGameSetupActions();
  const songs = useGameSetupSongs();
  const bundle = useGameSetupBundle();

  // The library the page rendered with is only the newest few rows, so the
  // search runs against the database rather than filtering what is on screen.
  const libraryMode = mode === "songs" ? "songs" : "bundles";
  const { items, isSearching } = useLibrarySearch(libraryMode, query, library[libraryMode]);
  const isFull = songs.length >= MAX_SONGS;

  function toSetupItem(item: LibraryItem): SetupItem {
    return {
      id: item.id,
      title: item.title,
      imageUrl: item.imageUrl,
      description:
        mode === "songs" ? item.artist : (item.description ?? t("library.songCount", { count: item.songCount ?? 0 })),
    };
  }

  return (
    <section className="surface-panel flex min-h-0 flex-1 flex-col gap-3 p-4 sm:p-5">
      <h2 className="text-subtitle">{t(`setup.picker.${mode}.title`)}</h2>
      <p className="text-description">{t(`setup.picker.${mode}.hint`)}</p>

      <SearchInput
        value={query}
        onChange={setQuery}
        placeholder={t(`setup.search.${mode}`)}
        clearLabel={t("setup.search.clear")}
      />

      {items.length > 0 ? (
        // Dimmed rather than emptied while a query is in flight: results
        // swapping to a spinner and back makes the list flicker on every
        // keystroke.
        <ul
          className={`flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1 transition-opacity duration-150 ${
            isSearching ? "opacity-50" : ""
          }`}
        >
          {items.map((item) => {
            const setupItem = toSetupItem(item);
            const isPicked = mode === "songs" ? songs.some((song) => song.id === item.id) : bundle?.id === item.id;

            return (
              <SetupRow
                key={item.id}
                item={setupItem}
                actions={
                  <Button
                    size="sm"
                    variant={isPicked ? "secondary" : "primary"}
                    disabled={isPicked || (mode === "songs" && isFull)}
                    onClick={() => (mode === "songs" ? addSong(setupItem) : selectBundle(setupItem))}
                  >
                    {isPicked ? t("setup.picked") : t("setup.add")}
                  </Button>
                }
              />
            );
          })}
        </ul>
      ) : (
        // "Nothing matched" and "there is nothing here" are different dead
        // ends: the first one you fix by editing the query.
        <p className="text-description py-8 text-center">
          {isSearching
            ? t("setup.search.searching")
            : query
              ? t("setup.search.empty", { query })
              : t(`library.${libraryMode}.empty`)}
        </p>
      )}

      {mode === "songs" && isFull ? (
        <p className="text-description">{t("setup.limitReached", { max: MAX_SONGS })}</p>
      ) : null}
    </section>
  );
}

export default SetupPicker;
