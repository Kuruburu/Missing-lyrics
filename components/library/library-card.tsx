import { Button } from "@/components/button";
import { LibraryImage } from "./library-image";

interface LibraryCardProps {
  title: string;
  meta: string;
  description?: string | null;
  imageUrl?: string | null;
  playLabel: string;
}

export function LibraryCard({ title, meta, description, imageUrl, playLabel }: LibraryCardProps) {
  return (
    <article className="surface-card flex w-36 shrink-0 flex-col overflow-hidden">
      <LibraryImage imageUrl={imageUrl} />

      <div className="flex flex-1 flex-col gap-0.5 p-2.5">
        <h3 className="text-label truncate">{title}</h3>
        <p className="text-description truncate">{meta}</p>
        <p className="text-description line-clamp-2 h-[2lh]">{description}</p>
        <Button size="sm" className="mt-2 w-full">
          {playLabel}
        </Button>
      </div>
    </article>
  );
}

export default LibraryCard;
