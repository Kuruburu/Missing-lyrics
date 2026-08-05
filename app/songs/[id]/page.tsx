import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getT } from "@/app/i18n/server";
import { ButtonLink } from "@/components/button";
import { PanelFallback } from "@/components/panel-fallback";
import { SongPreviewPanel } from "@/components/preview/song-preview-panel";
import { Screen } from "@/components/screen";
import { getSongPreview } from "@/lib/preview";

/**
 * Holds every await on this page, so it is the only thing that can suspend —
 * `params` included, or the page itself would block on it before returning.
 *
 * This has to be its own component: awaiting in `SongPage` below would stop the
 * whole screen from being sent, and a <Suspense> around a child that never
 * suspends streams nothing. The boundary can only split off work underneath it.
 */
async function SongPanel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const song = await getSongPreview(id);
  if (!song) notFound();

  return <SongPreviewPanel song={song} className="min-h-0 flex-1" />;
}

/** Song preview: the whole track, with its gaps covered or filled in. */
export default async function SongPage({ params }: { params: Promise<{ id: string }> }) {
  const { t } = await getT();

  return (
    <Screen>
      <div className="flex min-h-0 flex-col gap-4 sm:gap-5 lg:min-h-0 lg:flex-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-subtitle">{t("preview.songTitle")}</h2>
          <ButtonLink href="/browse" variant="secondary">
            {t("preview.back")}
          </ButtonLink>
        </div>

        <Suspense fallback={<PanelFallback label={t("app.loading")} />}>
          <SongPanel params={params} />
        </Suspense>
      </div>
    </Screen>
  );
}
