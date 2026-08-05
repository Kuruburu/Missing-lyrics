import Link from "next/link";
import type { ReactNode } from "react";
import { getT } from "@/app/i18n/server";

/**
 * The bordered "screen" every page lives in, with the game name straddling its
 * top edge from outside. The name is a link home — a real <a>, not a button
 * with a router push, so cmd-click / middle-click / "open in new tab" all work
 * and it is announced as a link.
 *
 * From `lg` up the frame is a fixed box: it fills the viewport that the title
 * leaves over, so it encloses exactly the same area on every page and never
 * grows or shrinks with its contents. Regions inside it scroll instead — which
 * means children must be able to give up height, i.e. carry `min-h-0` and put
 * `overflow-y-auto` on whichever region should absorb the overflow.
 *
 * Below `lg` there is not enough height to be worth it: the frame goes back to
 * hugging its contents and the page scrolls as normal.
 */
export async function Screen({ children }: { children: ReactNode }) {
  const { t } = await getT();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-6 lg:h-screen lg:p-8">
      <h1 className="text-title relative z-10 -mb-4 text-center sm:-mb-5">
        <Link
          href="/"
          className="inline-block rounded-sm transition duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          {t("app.title")}
        </Link>
      </h1>

      <div className="surface-screen flex w-full max-w-400 flex-col p-4 pt-7 sm:p-6 sm:pt-9 lg:min-h-0 lg:flex-1 lg:overflow-hidden">
        {children}
      </div>
    </main>
  );
}

export default Screen;
