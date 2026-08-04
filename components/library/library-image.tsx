import Image from "next/image";
type Props = {
  imageUrl?: string | null;
};

export const LibraryImage = ({ imageUrl }: Props) => {
  return (
    <div className="relative aspect-square w-full border-b-2 border-ink bg-linear-to-br from-action-from to-action-to">
      {imageUrl ? (
        <Image src={imageUrl} alt="" fill sizes="144px" className="object-cover" />
      ) : (
        <span aria-hidden className="text-subtitle absolute inset-0 flex items-center justify-center">
          ♪
        </span>
      )}
    </div>
  );
};
