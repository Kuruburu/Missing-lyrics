import { notFound } from "next/navigation";
import { getT } from "@/app/i18n/server";
import { ButtonLink } from "@/components/button";
import { BundlePreview } from "@/components/preview/bundle-preview";
import { Screen } from "@/components/screen";
import { getBundlePreview } from "@/lib/preview";

/** Bundle preview: the track list on the left, the picked song's lyrics beside it. */
export default async function BundlePage({ params }: { params: Promise<{ id: string }> }) {
  const { t } = await getT();
  const { id } = await params;

  const bundle = await getBundlePreview(id);
  if (!bundle) notFound();

  return (
    <Screen>
      <div className="flex min-h-0 flex-col gap-4 sm:gap-5 lg:min-h-0 lg:flex-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-subtitle">{t("preview.bundleTitle")}</h2>
          <ButtonLink href="/browse" variant="secondary">
            {t("preview.back")}
          </ButtonLink>
        </div>

        <BundlePreview bundle={bundle} />
      </div>
    </Screen>
  );
}
