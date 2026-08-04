import { getT } from "@/app/i18n/server";
import { ButtonLink } from "@/components/button";
import { Screen } from "@/components/screen";
import GameOptions from "@/components/setup/game-options";
import SetupList from "@/components/setup/setup-list";
import SetupPicker from "@/components/setup/setup-picker";
import { getLibrary } from "@/lib/library";

export default async function Play() {
  const { t } = await getT();
  const library = await getLibrary();

  return (
    <Screen>
      <div className="grid items-stretch gap-4 sm:gap-5 lg:min-h-0 lg:flex-1 lg:grid-cols-2">
        <div className="flex min-h-0 flex-col gap-4 sm:gap-5">
          <SetupPicker library={library} />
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
