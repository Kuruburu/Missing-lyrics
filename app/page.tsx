import { getT } from "@/app/i18n/server";
import { ButtonLink } from "@/components/button";
import { InfoBoard } from "@/components/info-board";
import { LanguageSwitcher } from "@/components/language-switcher";
import LibraryShelf from "@/components/library/library-shelf";
import { Screen } from "@/components/screen";
import { UserMenu } from "@/components/user-menu";
import { getLibrary } from "@/lib/library";

/**
 * Start screen.
 *
 * Everything lives inside one bordered "screen", with the game name sitting on
 * top of its upper edge. Inside, two columns:
 *
 *   left   library shelf  ->  what the game is  ->  play / browse buttons
 *   right  sign in        ->  info board        ->  language switcher
 */
export default async function Home() {
  const { t } = await getT();

  // Deliberately not awaited: handing the promise to the shelf lets the rest of
  // the screen render now and the card strip stream in behind it. Safe to pass
  // unhandled because `getLibrary` catches its own errors and resolves to empty
  // shelves rather than rejecting.
  const libraryPromise = getLibrary();

  return (
    <Screen>
      <div className="grid items-stretch gap-4 sm:gap-5 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {/* Left column. `min-w-0` is what stops the shelf's card strip from
            forcing the column to its full scroll width — see AGENTS.md. */}
        <div className="flex min-h-0 min-w-0 flex-col gap-4 sm:gap-5">
          <LibraryShelf libraryPromise={libraryPromise} />

          <section className="surface-panel min-h-0 flex-1 overflow-y-auto p-5">
            <h2 className="text-subtitle mb-2">{t("about.title")}</h2>
            <p className="text-default mb-3">{t("about.lead")}</p>
            <p className="text-description mb-3">{t("about.body")}</p>
            <p className="text-description">{t("about.closing")}</p>
          </section>

          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/play" size="lg">
              {t("home.startPlaying")}
            </ButtonLink>
            <ButtonLink href="/browse" variant="secondary" size="lg">
              {t("home.browseAndCreate")}
            </ButtonLink>
          </div>
        </div>

        {/* Right column */}
        <div className="flex min-h-0 min-w-0 flex-col gap-4 sm:gap-5">
          <div className="flex justify-end">
            <UserMenu />
          </div>

          <InfoBoard className="min-h-0 flex-1 overflow-y-auto" />

          <div className="flex justify-end">
            <LanguageSwitcher />
          </div>
        </div>
      </div>
    </Screen>
  );
}
