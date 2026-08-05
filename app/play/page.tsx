import { getT } from "@/app/i18n/server";
import { ButtonLink } from "@/components/button";
import { Screen } from "@/components/screen";
import GameOptions from "@/components/setup/game-options";
import SetupList from "@/components/setup/setup-list";
import SetupPicker from "@/components/setup/setup-picker";
import { getLibrary } from "@/lib/library";

export default async function Play() {
  const { t } = await getT();

  // Deliberately not awaited: the picker takes the promise, so the rest of the
  // screen renders now and only its row list waits. Safe to pass unhandled
  // because `getLibrary` catches its own errors and resolves to empty shelves.
  const libraryPromise = getLibrary();

  return (
    <Screen>
      <div className="grid items-stretch gap-4 sm:gap-5 lg:min-h-0 lg:flex-1 lg:grid-cols-2">
        {/* `min-w-0`: without it the setup rows' intrinsic width sizes the
            grid column and the page scrolls sideways — see AGENTS.md. */}
        <div className="flex min-h-0 min-w-0 flex-col gap-4 sm:gap-5">
          <SetupPicker libraryPromise={libraryPromise} />
          <GameOptions />
          <ButtonLink href="/" variant="secondary" className="self-start">
            {t("setup.back")}
          </ButtonLink>
        </div>

        <SetupList />
      </div>
    </Screen>
  );
}
