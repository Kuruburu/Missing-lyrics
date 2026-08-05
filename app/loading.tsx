import { getT } from "@/app/i18n/server";
import { Screen } from "@/components/screen";
import { Spinner } from "@/components/spinner";

/**
 * Shown while a page's Server Component is still awaiting the database.
 *
 * It sits at the root, so it covers every route that does not define its own
 * `loading.tsx`. Because it draws the same <Screen> the page will, the frame
 * and the title stay put across the transition and only the inside swaps.
 *
 * Below `lg` the frame hugs its contents, and a lone spinner would make it
 * collapse to a sliver and then jump to full height — hence the `min-h`.
 */
export default async function Loading() {
  const { t } = await getT();

  return (
    <Screen>
      <div className="flex min-h-[60vh] items-center justify-center lg:min-h-0 lg:flex-1">
        <Spinner label={t("app.loading")} />
      </div>
    </Screen>
  );
}
