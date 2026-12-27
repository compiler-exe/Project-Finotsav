import type { Ref } from "react";
import { gallerySlots } from "@/content/gallery";
import { PhotoCard } from "./PhotoCard";

type PhotoGridProps = {
  listRef: Ref<HTMLUListElement>;
  onOpen: (index: number) => void;
};

export function PhotoGrid({ listRef, onOpen }: PhotoGridProps) {
  return (
    <ul
      ref={listRef}
      className="page-width grid items-start gap-6 pt-5 pb-20 sm:grid-cols-2 md:pb-[120px] lg:grid-cols-3"
    >
      {gallerySlots.map((slot, index) => (
        <li key={index}>
          <PhotoCard
            slot={slot}
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
            onOpen={() => onOpen(index)}
          />
        </li>
      ))}
    </ul>
  );
}
