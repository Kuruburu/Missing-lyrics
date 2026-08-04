import Image from "next/image";
import { Button } from "@/components/button";

/**
 * One tile on the library shelf — cover art, title, a meta line and a play
 * button. Fixed width so the shelf scrolls in even steps.
 */

interface LibraryCardProps {
  title: string;
  /** Artist for a song, song count for a bundle. */
  meta: string;
  description?: string | null;
  imageUrl?: string | null;
  playLabel: string;
}

export function LibraryCard({
  title,
  meta,
  description,
  imageUrl,
  playLabel,
}: LibraryCardProps) {
  return (
    <article className="surface-card flex w-44 shrink-0 flex-col overflow-hidden">
      <div className="relative aspect-square w-full border-b-2 border-ink bg-linear-to-br from-action-from to-action-to">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt=""
            fill
            sizes="176px"
            className="object-cover"
          />
        ) : (
          // No cover art — a big note keeps the tile from looking broken.
          <span
            aria-hidden
            className="text-title absolute inset-0 flex items-center justify-center"
          >
            ♪
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-0.5 p-3">
        <h3 className="text-label truncate">{title}</h3>
        <p className="text-description truncate">{meta}</p>
        {/* Always two lines tall, even when there is nothing to show: songs
            carry no description, so reserving the space keeps every card the
            same height and stops the shelf jumping when the mode flips.
            `lh` is the element's own line-height, so it follows the type
            scale rather than a hardcoded pixel height. */}
        <p className="text-description line-clamp-2 h-[2lh]">{description}</p>
        <Button size="sm" className="mt-3 w-full">
          {playLabel}
        </Button>
      </div>
    </article>
  );
}

export default LibraryCard;
