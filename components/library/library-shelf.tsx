"use client";

import { Suspense, use, useState } from "react";
import { useT } from "next-i18next/client";
import { SegmentedToggle } from "@/components/segmented-toggle";
import { Spinner } from "@/components/spinner";
import type { Library, LibraryMode } from "@/lib/library";
import LibraryCard from "./library-card";

/** Non-breaking space — gives the placeholder's empty text rows a line box.
    Written as an escape: the literal character is invisible in an editor and
    easy to "tidy" into a plain space, which would collapse the row again. */
const NBSP = "\u00A0";

/**
 * The cards themselves — the only part of the shelf that waits on the database.
 *
 * `use()` unwraps the promise the server handed down and suspends until it
 * resolves, which is what lets the <Suspense> boundary sit *inside* this client
 * component rather than around the whole shelf. Switching mode afterwards
 * re-reads the same settled promise, so the toggle never suspends twice.
 */
function ShelfCards({ libraryPromise, mode }: { libraryPromise: Promise<Library>; mode: LibraryMode }) {
  const { t } = useT();
  const items = use(libraryPromise)[mode];

  if (items.length === 0) {
    return <p className="text-description py-8 text-center">{t(`library.${mode}.empty`)}</p>;
  }

  return (
    <div className="shelf-scroller -mx-1 flex snap-x snap-mandatory gap-3 px-1 pt-1 pb-3">
      {items.map((item) => (
        <LibraryCard
          key={item.id}
          className="w-36 shrink-0"
          title={item.title}
          meta={mode === "bundles" ? t("library.songCount", { count: item.songCount ?? 0 }) : (item.artist ?? "")}
          description={item.description}
          imageUrl={item.imageUrl}
          playLabel={t("library.play")}
        />
      ))}
    </div>
  );
}

/**
 * Placeholder for the card strip.
 *
 * A spinner is far shorter than a card, so a plain centred one makes the panel
 * grow the moment the strip arrives. Rather than hard-code a height — the card
 * is ~370px, and the scroller's reserved scrollbar gutter is browser-dependent
 * on top of that — this lays out one real card with `visibility: hidden` and
 * floats the spinner over it. Nothing to keep in sync: change the card's design
 * and the placeholder follows. `invisible` also keeps it out of the tab order
 * and the accessibility tree, so only the spinner's own label is announced.
 *
 * The non-breaking spaces are load-bearing: an empty <h3> forms no line box and
 * would collapse to zero height, which is the bug this component exists to fix.
 */
function ShelfFallback({ label }: { label: string }) {
  return (
    <div className="relative">
      <div className="shelf-scroller -mx-1 flex snap-x snap-mandatory gap-3 px-1 pt-1 pb-3">
        <div className="invisible w-36 shrink-0">
          <LibraryCard title={NBSP} meta={NBSP} description={NBSP} playLabel={NBSP} />
        </div>
      </div>

      <div className="absolute inset-0 flex items-center justify-center">
        <Spinner label={label} />
      </div>
    </div>
  );
}

/**
 * The shelf on the start screen.
 *
 * It takes the library as an unresolved promise rather than as data, so the
 * heading and the bundles/songs toggle render and respond immediately while
 * only the card strip waits. `mode` has to stay client state here — both the
 * heading and the toggle read it — which is exactly why the boundary is drawn
 * in this file instead of around a server component in `app/page.tsx`.
 */
export function LibraryShelf({ libraryPromise }: { libraryPromise: Promise<Library> }) {
  const { t } = useT();
  const [mode, setMode] = useState<LibraryMode>("bundles");

  return (
    <section className="surface-panel flex flex-col gap-3 p-4">
      <h2 className="text-subtitle">{t(`library.${mode}.heading`)}</h2>

      <Suspense fallback={<ShelfFallback label={t("app.loading")} />}>
        <ShelfCards libraryPromise={libraryPromise} mode={mode} />
      </Suspense>

      <SegmentedToggle
        size="sm"
        label={t("library.switchLabel")}
        value={mode}
        onChange={setMode}
        className="self-start"
        options={[
          { value: "bundles", label: t("library.bundles.tab") },
          { value: "songs", label: t("library.songs.tab") },
        ]}
      />
    </section>
  );
}

export default LibraryShelf;
