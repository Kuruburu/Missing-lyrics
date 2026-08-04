"use client";

import { useRouter } from "next/navigation";
import { useT } from "next-i18next/client";
import LibraryCard from "@/components/library/library-card";
import { useLibrarySearch } from "@/hooks/use-library-search";
import type { Library, LibraryItem } from "@/lib/library";
import { useBrowseMode, useBrowseQuery } from "@/lib/stores/browse";
import { useGameSetupActions } from "@/lib/stores/game-setup";

export function BrowseResults({ library }: { library: Library }) {
  const { t } = useT();
  const router = useRouter();

  const mode = useBrowseMode();
  const query = useBrowseQuery();
  const { setMode: setSetupMode, addSong, selectBundle } = useGameSetupActions();

  // The page only server-rendered the newest few rows, so anything typed is
  // searched in the database rather than filtered out of what is on screen.
  const { items, isSearching } = useLibrarySearch(mode, query, library[mode]);

  /** Puts the card into the play line-up and hands over to the setup screen. */
  function play(item: LibraryItem) {
    const setupItem = {
      id: item.id,
      title: item.title,
      imageUrl: item.imageUrl,
      description:
        mode === "songs" ? item.artist : (item.description ?? t("library.songCount", { count: item.songCount ?? 0 })),
    };

    if (mode === "songs") {
      setSetupMode("songs");
      addSong(setupItem);
    } else {
      setSetupMode("bundle");
      selectBundle(setupItem);
    }

    router.push("/play");
  }

  return (
    <section className="surface-panel flex min-h-0 flex-1 flex-col gap-3 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-subtitle">{t(`library.${mode}.tab`)}</h2>
        <p className="text-description">{t("browse.count", { count: items.length })}</p>
      </div>

      {items.length > 0 ? (
        // Dimmed rather than emptied while a query is in flight: results
        // swapping to a spinner and back makes the grid flicker on every
        // keystroke.
        // Cards keep the shelf's fixed width and wrap, rather than stretching
        // to fill a grid column — a card as wide as a sixth of the screen
        // turns its cover art into a poster and pushes Play out of sight.
        <div
          className={`flex min-h-0 flex-1 flex-wrap content-start gap-3 overflow-y-auto pt-1 pr-1 pb-1 transition-opacity duration-150 ${
            isSearching ? "opacity-50" : ""
          }`}
        >
          {items.map((item) => (
            <LibraryCard
              key={item.id}
              className="w-36 shrink-0"
              title={item.title}
              meta={mode === "bundles" ? t("library.songCount", { count: item.songCount ?? 0 }) : (item.artist ?? "")}
              description={item.description}
              imageUrl={item.imageUrl}
              previewHref={mode === "bundles" ? `/bundles/${item.id}` : `/songs/${item.id}`}
              playLabel={t("library.play")}
              onPlay={() => play(item)}
            />
          ))}
        </div>
      ) : (
        // "Nothing matched" and "there is nothing here" are different dead
        // ends: the first one you fix by editing the query.
        <p className="text-description flex min-h-0 flex-1 items-center justify-center py-8 text-center">
          {isSearching
            ? t("browse.search.searching")
            : query.trim()
              ? t("browse.search.empty", { query: query.trim() })
              : t(`library.${mode}.empty`)}
        </p>
      )}
    </section>
  );
}

export default BrowseResults;
