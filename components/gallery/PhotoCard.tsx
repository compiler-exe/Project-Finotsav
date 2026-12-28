import Image from "next/image";
import type { GallerySlot } from "@/content/gallery";

type PhotoCardProps = {
  slot: GallerySlot;
  sizes: string;
  photoClassName?: string;
  captionClassName?: string;
  onOpen: () => void;
};

/** Fills the width it is given; the photo keeps its own shape and colours. */
export function PhotoCard({
  slot,
  sizes,
  photoClassName = "",
  captionClassName = "block",
  onOpen,
}: PhotoCardProps) {
  const { tag, caption, photo } = slot;
  const frame =
    "hover-card cut-corner-[28px] md:cut-corner-[40px] block w-full bg-card p-2.5 text-left md:p-3.5";

  if (!photo) {
    return (
      <div className={frame}>
        <Tag>{tag}</Tag>
        <div className="grid aspect-4/3 place-items-center border-2 border-dashed border-lilac text-[18px] text-lilac md:text-[20px]">
          Photo goes here
        </div>
        {caption && <Caption className={captionClassName}>{caption}</Caption>}
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`cursor-pointer noscript:pointer-events-none focus-visible:-outline-offset-4 ${frame}`}
    >
      <Tag>{tag}</Tag>
      <Image
        src={photo.image}
        alt={photo.alt}
        sizes={sizes}
        draggable={false}
        className={`h-auto w-full ${photoClassName}`}
      />
      {caption && <Caption className={captionClassName}>{caption}</Caption>}
    </button>
  );
}

function Tag({ children }: { children: string }) {
  return (
    <span className="mb-2.5 block text-[16px] font-bold text-lime md:mb-3 md:text-[20px]">
      {children}
    </span>
  );
}

type CaptionProps = { children: string; className: string };

function Caption({ children, className }: CaptionProps) {
  return (
    <span className={`mt-2.5 mr-8 text-[16px] text-soft md:mt-3 md:mr-10 md:text-[20px] ${className}`}>
      {children}
    </span>
  );
}
