import { getT } from "@/app/i18n/server";
import BrowseControls from "@/components/browse/browse-controls";
import BrowseResults from "@/components/browse/browse-results";
import { ButtonLink } from "@/components/button";
import { Screen } from "@/components/screen";
import { getLibrary } from "@/lib/library";

/**
 * Browse screen: one search field over the whole library, a switch for which
 * half of it to look at, and the matches as a grid.
 *
 * The library loaded here is only the newest rows — it is what the grid paints
 * with before anyone types. Searching itself happens in the database, through
 * `searchLibraryAction`.
 */
export default async function Browse() {
  const { t } = await getT();
  const library = await getLibrary();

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
        <BrowseResults library={library} />
      </div>
    </Screen>
  );
}
