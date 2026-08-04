import Link from "next/link";
import { Button } from "@/components/button";
import { LibraryImage } from "./library-image";

interface LibraryCardProps {
  title: string;
  meta: string;
  description?: string | null;
  imageUrl?: string | null;
  playLabel: string;
  onPlay?: () => void;
  /** Given, the cover and the title open the preview. */
  previewHref?: string;
  /** Passed to the cover art — the card itself is sized by its container. */
  imageSizes?: string;
  className?: string;
}

/**
 * One shelf or grid tile. It carries no width of its own: the horizontal shelf
 * gives it a fixed one, the browse grid lets the cell decide.
 */
export function LibraryCard({
  title,
  meta,
  description,
  imageUrl,
  playLabel,
  onPlay,
  previewHref,
  imageSizes,
  className = "",
}: LibraryCardProps) {
  const cover = <LibraryImage imageUrl={imageUrl} sizes={imageSizes} />;

  return (
    <article className={`surface-card flex flex-col overflow-hidden ${className}`}>
      {/* The cover and the title open the preview; Play stays a button of its
          own, since a button nested in a link is not valid markup. */}
      {previewHref ? (
        <Link href={previewHref} tabIndex={-1} aria-hidden className="block">
          {cover}
        </Link>
      ) : (
        cover
      )}

      <div className="flex flex-1 flex-col gap-0.5 p-2.5">
        <h3 className="text-label truncate">
          {previewHref ? (
            <Link
              href={previewHref}
              className="rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {title}
            </Link>
          ) : (
            title
          )}
        </h3>
        <p className="text-description truncate">{meta}</p>
        <p className="text-description line-clamp-2 h-[2lh]">{description}</p>
        <Button size="sm" className="mt-2 w-full" onClick={onPlay}>
          {playLabel}
        </Button>
      </div>
    </article>
  );
}

export default LibraryCard;
