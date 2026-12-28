import Image, { type StaticImageData } from "next/image";

type TintedArtProps = {
  image: StaticImageData;
  /** Tailwind opacity classes for the picture and the violet-to-pink tint. */
  imageClassName?: string;
  tintClassName: string;
  preload?: boolean;
};

/** Full-width background art. The parent must be `relative isolate`. */
export function TintedArt({
  image,
  imageClassName = "",
  tintClassName,
  preload = false,
}: TintedArtProps) {
  return (
    <>
      <Image
        src={image}
        alt=""
        fill
        preload={preload}
        // Ahead of the scripts, which can wait for the picture.
        fetchPriority={preload ? "high" : undefined}
        sizes="100vw"
        className={`-z-10 object-cover ${imageClassName}`}
      />
      <div
        className={`absolute inset-0 -z-10 bg-linear-to-r/srgb from-violet to-pink mix-blend-color ${tintClassName}`}
      />
    </>
  );
}
