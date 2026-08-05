"use client";

import { Suspense, use } from "react";
import { useT } from "next-i18next/client";
import { Button } from "@/components/button";
import { SearchInput } from "@/components/search-input";
import { Spinner } from "@/components/spinner";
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

/**
 * The rows — the only part of the picker that waits on the database.
 *
 * `use()` unwraps the promise the page handed down and suspends until it
 * resolves, so the <Suspense> boundary can sit inside the panel rather than
 * around it. Everything this needs beyond the library comes from the setup
 * store, which any client component can read directly.
 */
function PickerRows({ libraryPromise }: { libraryPromise: Promise<Library> }) {
  const { t } = useT();

  const mode = useGameSetupMode();
  const query = useGameSetupQuery();
  const { addSong, selectBundle } = useGameSetupActions();
  const songs = useGameSetupSongs();
  const bundle = useGameSetupBundle();

  const libraryMode = mode === "songs" ? "songs" : "bundles";
  const library = use(libraryPromise);

  // The library the page rendered with is only the newest few rows, so the
  // search runs against the database rather than filtering what is on screen.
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

  if (items.length === 0) {
    // "Nothing matched" and "there is nothing here" are different dead ends:
    // the first one you fix by editing the query.
    return (
      <p className="text-description py-8 text-center">
        {isSearching
          ? t("setup.search.searching")
          : query
            ? t("setup.search.empty", { query })
            : t(`library.${libraryMode}.empty`)}
      </p>
    );
  }

  return (
    // Dimmed rather than emptied while a query is in flight: results swapping
    // to a spinner and back makes the list flicker on every keystroke.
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
  );
}

/**
 * Left-hand panel of the setup screen: what you can add, and a search over it.
 *
 * It takes the library as an unresolved promise rather than as data, so the
 * heading, the hint and the search field render and respond immediately while
 * only the row list waits on the database.
 */
export function SetupPicker({ libraryPromise }: { libraryPromise: Promise<Library> }) {
  const { t } = useT();

  const mode = useGameSetupMode();
  const query = useGameSetupQuery();
  const { setQuery } = useGameSetupActions();
  const songs = useGameSetupSongs();
  const isFull = songs.length >= MAX_SONGS;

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

      {/* `flex-1` so the placeholder claims the same space the list will, and
          `min-h-40` to match the empty slot elsewhere on this screen — below
          `lg` the panel is content-sized and would otherwise collapse. */}
      <Suspense
        fallback={
          <div className="flex min-h-40 flex-1 items-center justify-center">
            <Spinner label={t("app.loading")} />
          </div>
        }
      >
        <PickerRows libraryPromise={libraryPromise} />
      </Suspense>

      {mode === "songs" && isFull ? (
        <p className="text-description">{t("setup.limitReached", { max: MAX_SONGS })}</p>
      ) : null}
    </section>
  );
}

export default SetupPicker;
