import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getT } from "@/app/i18n/server";
import { ButtonLink } from "@/components/button";
import { PanelFallback } from "@/components/panel-fallback";
import { BundlePreview } from "@/components/preview/bundle-preview";
import { Screen } from "@/components/screen";
import { getBundlePreview } from "@/lib/preview";

/** Holds every await on this page — see the note in `app/songs/[id]/page.tsx`. */
async function BundlePanels({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const bundle = await getBundlePreview(id);
  if (!bundle) notFound();

  return <BundlePreview bundle={bundle} />;
}

/**
 * Placeholder for both halves of the preview.
 *
 * The grid mirrors the one `BundlePreview` draws — same columns, same `order`
 * swap — so the two boxes land where the real panels will and the page does not
 * reflow around them. The spinner sits in the wide lyrics panel; the track list
 * beside it only holds its space.
 */
function BundleFallback({ label }: { label: string }) {
  return (
    <div className="grid items-stretch gap-4 sm:gap-5 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <PanelFallback className="lg:order-2 lg:h-full" />
      <PanelFallback label={label} className="lg:order-1 lg:h-full" />
    </div>
  );
}

/** Bundle preview: the track list on the left, the picked song's lyrics beside it. */
export default async function BundlePage({ params }: { params: Promise<{ id: string }> }) {
  const { t } = await getT();

  return (
    <Screen>
      <div className="flex min-h-0 flex-col gap-4 sm:gap-5 lg:min-h-0 lg:flex-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-subtitle">{t("preview.bundleTitle")}</h2>
          <ButtonLink href="/browse" variant="secondary">
            {t("preview.back")}
          </ButtonLink>
        </div>

        <Suspense fallback={<BundleFallback label={t("app.loading")} />}>
          <BundlePanels params={params} />
        </Suspense>
      </div>
    </Screen>
  );
}
