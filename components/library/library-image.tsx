import Image from "next/image";
type Props = {
  imageUrl?: string | null;
  /** How wide the card renders — the shelf is fixed, the browse grid fluid. */
  sizes?: string;
};

export const LibraryImage = ({ imageUrl, sizes = "144px" }: Props) => {
  return (
    <div className="relative aspect-square w-full border-b-2 border-ink bg-linear-to-br from-action-from to-action-to">
      {imageUrl ? (
        <Image src={imageUrl} alt="" fill sizes={sizes} className="object-cover" />
      ) : (
        <span aria-hidden className="text-subtitle absolute inset-0 flex items-center justify-center">
          ♪
        </span>
      )}
    </div>
  );
};
