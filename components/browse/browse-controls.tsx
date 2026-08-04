"use client";

import { useT } from "next-i18next/client";
import { SearchInput } from "@/components/search-input";
import { SegmentedToggle } from "@/components/segmented-toggle";
import { useBrowseActions, useBrowseMode, useBrowseQuery } from "@/lib/stores/browse";

/**
 * The bar at the top of /browse: what to search, and which half of the library
 * to search it in. Both live in the browse store, so the results grid below
 * reads them without either component owning the other.
 */
export function BrowseControls() {
  const { t } = useT();

  const mode = useBrowseMode();
  const query = useBrowseQuery();
  const { setMode, setQuery } = useBrowseActions();

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <SearchInput
        className="min-w-0 flex-1"
        value={query}
        onChange={setQuery}
        placeholder={t(`browse.search.${mode}`)}
        clearLabel={t("browse.search.clear")}
      />

      <SegmentedToggle
        label={t("library.switchLabel")}
        value={mode}
        onChange={setMode}
        className="self-start sm:self-auto"
        options={[
          { value: "bundles", label: t("library.bundles.tab") },
          { value: "songs", label: t("library.songs.tab") },
        ]}
      />
    </div>
  );
}

export default BrowseControls;
