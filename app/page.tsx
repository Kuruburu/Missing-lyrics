import { getT } from "@/app/i18n/server";
import { Button } from "@/components/button";
import { InfoBoard } from "@/components/info-board";
import { LanguageSwitcher } from "@/components/language-switcher";
import { LibraryShelf } from "@/components/library-shelf";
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
  const library = await getLibrary();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
      {/* Outside the frame, straddling its top edge. */}
      <h1 className="text-title relative z-10 -mb-4 text-center sm:-mb-5">
        {t("app.title")}
      </h1>

      <div className="surface-screen w-full max-w-6xl p-4 pt-7 sm:p-6 sm:pt-9">
        <div className="grid items-stretch gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          {/* Left column */}
          <div className="flex flex-col gap-4 sm:gap-5">
            <LibraryShelf library={library} />

            <section className="surface-panel flex-1 p-5">
              <h2 className="text-subtitle mb-2">{t("about.title")}</h2>
              <p className="text-default mb-3">{t("about.lead")}</p>
              <p className="text-description mb-3">{t("about.body")}</p>
              <p className="text-description">{t("about.closing")}</p>
            </section>

            <div className="flex flex-wrap gap-3">
              <Button size="lg">{t("home.startPlaying")}</Button>
              <Button variant="secondary" size="lg">
                {t("home.browseAndCreate")}
              </Button>
            </div>
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-4 sm:gap-5">
            <div className="flex justify-end">
              <UserMenu />
            </div>

            <InfoBoard className="flex-1" />

            <div className="flex justify-end">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
