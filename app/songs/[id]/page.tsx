import { notFound } from "next/navigation";
import { getT } from "@/app/i18n/server";
import { ButtonLink } from "@/components/button";
import { SongPreviewPanel } from "@/components/preview/song-preview-panel";
import { Screen } from "@/components/screen";
import { getSongPreview } from "@/lib/preview";

/** Song preview: the whole track, with its gaps covered or filled in. */
export default async function SongPage({ params }: { params: Promise<{ id: string }> }) {
  const { t } = await getT();
  const { id } = await params;

  const song = await getSongPreview(id);
  if (!song) notFound();

  return (
    <Screen>
      <div className="flex min-h-0 flex-col gap-4 sm:gap-5 lg:min-h-0 lg:flex-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-subtitle">{t("preview.songTitle")}</h2>
          <ButtonLink href="/browse" variant="secondary">
            {t("preview.back")}
          </ButtonLink>
        </div>

        <SongPreviewPanel song={song} className="min-h-0 flex-1" />
      </div>
    </Screen>
  );
}
