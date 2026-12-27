"use client";

import { useRef, useState } from "react";
import { PageHero } from "../PageHero";
import { FlyThrough, type FlyThroughHandle } from "./FlyThrough";
import { Lightbox } from "./Lightbox";
import { PhotoGrid } from "./PhotoGrid";

type GalleryProps = { title: string; intro: string };

/**
 * Both layouts are in the page and CSS shows one of them, so people who ask
 * for reduced motion never see the fly-through, even while the page loads.
 */
export function Gallery({ title, intro }: GalleryProps) {
  const [openPhoto, setOpenPhoto] = useState<number | null>(null);
  const flyThroughRef = useRef<FlyThroughHandle>(null);
  const gridRef = useRef<HTMLUListElement>(null);

  const closePhoto = () => {
    if (openPhoto === null) return;
    setOpenPhoto(null);
    // Return to the photo that was last on screen, in whichever layout is used.
    requestAnimationFrame(() => {
      const grid = gridRef.current;
      if (grid?.offsetParent) {
        grid.children[openPhoto].querySelector("button")?.focus();
      } else {
        flyThroughRef.current?.returnTo(openPhoto);
      }
    });
  };

  return (
    <>
      <div className="motion-reduce:hidden">
        <FlyThrough
          ref={flyThroughRef}
          title={title}
          intro={intro}
          isPaused={openPhoto !== null}
          onOpen={setOpenPhoto}
        />
      </div>
      <div className="hidden motion-reduce:block">
        <PageHero title={title} intro={intro} preload={false} />
        <PhotoGrid listRef={gridRef} onOpen={setOpenPhoto} />
      </div>
      {openPhoto !== null && (
        <Lightbox
          index={openPhoto}
          onChange={setOpenPhoto}
          onClose={closePhoto}
        />
      )}
    </>
  );
}
