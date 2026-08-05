import { Suspense } from "react";
import { getT } from "@/app/i18n/server";
import BrowseControls from "@/components/browse/browse-controls";
import BrowseResults from "@/components/browse/browse-results";
import { ButtonLink } from "@/components/button";
import { PanelFallback } from "@/components/panel-fallback";
import { Screen } from "@/components/screen";
import { getLibrary } from "@/lib/library";

/**
 * Holds the only await on this page, so it is the only thing that can suspend.
 *
 * This has to be its own component: awaiting `getLibrary()` in `Browse` below
 * would block the whole page from returning, and a <Suspense> around a child
 * that never suspends streams nothing. The boundary can only split off work
 * that happens underneath it.
 */
async function BrowseResultsLoader() {
  const library = await getLibrary();
  return <BrowseResults library={library} />;
}

/**
 * Browse screen: one search field over the whole library, a switch for which
 * half of it to look at, and the matches as a grid.
 *
 * Everything except the grid is static, so it is sent immediately and the grid
 * streams in behind it — the header, buttons and search bar are usable while
 * the database is still answering.
 *
 * The library loaded here is only the newest rows — it is what the grid paints
 * with before anyone types. Searching itself happens in the database, through
 * `searchLibraryAction`.
 */
export default async function Browse() {
  const { t } = await getT();

  return (
    <Screen>
      <div className="flex min-h-0 flex-col gap-4 sm:gap-5 lg:min-h-0 lg:flex-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-subtitle">{t("browse.title")}</h2>
            <p className="text-description">{t("browse.hint")}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ButtonLink href="/create">{t("create.action")}</ButtonLink>
            <ButtonLink href="/" variant="secondary">
              {t("setup.back")}
            </ButtonLink>
          </div>
        </div>

        <BrowseControls />

        <Suspense fallback={<PanelFallback label={t("app.loading")} />}>
          <BrowseResultsLoader />
        </Suspense>
      </div>
    </Screen>
  );
}
