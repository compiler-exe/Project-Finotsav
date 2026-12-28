"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { PageHero } from "../PageHero";
import { FlyThrough, type FlyThroughHandle } from "./FlyThrough";
import { Lightbox } from "./Lightbox";
import { PhotoGrid } from "./PhotoGrid";

type GalleryProps = { title: string; intro: string };

/**
 * Both layouts are in the page and CSS shows one of them, so people who ask
 * for reduced motion never see the fly-through, even while the page loads.
 * The grid is also what people without JavaScript get, and those whose text is
 * too large for the title to fit on one screen.
 */
export function Gallery({ title, intro }: GalleryProps) {
  const [openPhoto, setOpenPhoto] = useState<number | null>(null);
  const [hasNoRoom, setHasNoRoom] = useState(false);
  const flyThroughRef = useRef<FlyThroughHandle>(null);
  const gridRef = useRef<HTMLUListElement>(null);

  const handleNoRoom = useCallback((card: number | null) => {
    flushSync(() => setHasNoRoom(true));
    if (card === null) return;
    gridRef.current?.children[card].scrollIntoView({
      behavior: "instant",
      block: "center",
    });
  }, []);

  // A turned phone may have room again. Its browser bars only change the height.
  useEffect(() => {
    let width = window.innerWidth;
    const handleResize = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      setHasNoRoom(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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
      <div
        className={
          hasNoRoom ? "hidden" : "motion-reduce:hidden noscript:hidden"
        }
      >
        <FlyThrough
          ref={flyThroughRef}
          title={title}
          intro={intro}
          isPaused={openPhoto !== null}
          onOpen={setOpenPhoto}
          onNoRoom={handleNoRoom}
        />
      </div>
      <div
        className={
          hasNoRoom ? "" : "hidden motion-reduce:block noscript:block"
        }
      >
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
