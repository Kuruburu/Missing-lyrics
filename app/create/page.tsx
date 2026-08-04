import { getT } from "@/app/i18n/server";
import { ButtonLink } from "@/components/button";
import { SongCreator } from "@/components/create/song-creator";
import { Screen } from "@/components/screen";
import { UserMenu } from "@/components/user-menu";

/**
 * Create a song: search Genius for a track, then choose which words to hide.
 *
 * Saving needs a signed-in user (Song.createdById), which is why the sign-in
 * menu is on this page — the alternative is finding out at the last step.
 */
export default async function Create() {
  const { t } = await getT();

  return (
    <Screen>
      <div className="flex min-h-0 flex-col gap-4 sm:gap-5 lg:min-h-0 lg:flex-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-subtitle">{t("create.title")}</h2>
            <p className="text-description">{t("create.hint")}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <UserMenu />
            <ButtonLink href="/browse" variant="secondary">
              {t("preview.back")}
            </ButtonLink>
          </div>
        </div>

        <SongCreator />
      </div>
    </Screen>
  );
}
