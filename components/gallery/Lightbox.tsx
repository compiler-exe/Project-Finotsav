"use client";

import Image from "next/image";
import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
} from "react";
import { gallerySlots } from "@/content/gallery";

/** Sideways movement that counts as a swipe. */
const SWIPE_PX = 40;

type LightboxProps = {
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
};

/** The next slot that has a photo, wrapping round at either end. */
const findPhoto = (from: number, direction: 1 | -1) => {
  const count = gallerySlots.length;
  for (let moved = 1; moved < count; moved++) {
    const index = (from + direction * moved + count * moved) % count;
    if (gallerySlots[index].photo) return index;
  }
  return from;
};

export function Lightbox({ index, onChange, onClose }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const spaceRef = useRef<HTMLDivElement>(null);
  const pressRef = useRef<number>(null);
  const { tag, caption, photo } = gallerySlots[index];

  useEffect(() => {
    const dialog = dialogRef.current;
    const page = document.documentElement;
    dialog?.showModal();
    page.style.overflow = "hidden";
    return () => {
      dialog?.close();
      page.style.overflow = "";
    };
  }, []);

  const move = (direction: 1 | -1) => onChange(findPhoto(index, direction));

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") move(1);
    if (event.key === "ArrowLeft") move(-1);
  };

  const handlePointerUp = ({ clientX }: PointerEvent) => {
    if (pressRef.current === null) return;
    const distance = clientX - pressRef.current;
    pressRef.current = null;
    if (Math.abs(distance) > SWIPE_PX) move(distance < 0 ? 1 : -1);
  };

  if (!photo) return null;
  const { width, height } = photo.image;
  return (
    // The browser handles Esc, keeps focus inside and hides the page behind.
    <dialog
      ref={dialogRef}
      aria-label={photo.alt}
      onClose={() => {
        // React's development mode closes and reopens it; ignore that one.
        if (!dialogRef.current?.open) onClose();
      }}
      onKeyDown={handleKeyDown}
      onClick={(event) => {
        // The dark space round the photo closes it, but not its captions.
        const isBackground =
          event.target === event.currentTarget ||
          event.target === spaceRef.current;
        if (isBackground) onClose();
      }}
      className="m-auto max-h-dvh max-w-none overflow-y-auto bg-transparent text-paper backdrop:bg-ink/92"
    >
      {/*
        One size for every photo, so the buttons stay under the finger. On a
        phone held sideways they sit beside the photo, which gets the height.
        Zoomed in, the photo keeps a readable size and the viewer scrolls.
      */}
      <figure className="relative flex w-[min(92vw,1100px)] flex-col gap-3 [--room:max(min(68svh,100svh-160px),min(45vw,200px))] sideways:[--room:calc(100svh-24px)]">
        <div className="pointer-events-none z-1 flex items-center justify-between gap-6 sideways:absolute sideways:inset-x-0 sideways:top-0 sideways:items-start [&_button]:pointer-events-auto">
          <span className="text-[18px] font-bold text-lime md:text-[22px] sideways:max-w-[100px] sideways:text-[15px]">
            {tag}
          </span>
          <IconButton label="Close" path="M5 5l14 14M19 5L5 19" onClick={onClose} />
        </div>
        <div
          ref={spaceRef}
          onPointerDown={({ isPrimary, pointerType, clientX }) => {
            const isFinger = isPrimary && pointerType !== "mouse";
            pressRef.current = isFinger ? clientX : null;
          }}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            pressRef.current = null;
          }}
          className="grid h-(--room) touch-pan-y touch-pinch-zoom place-items-center overflow-hidden sideways:px-[104px]"
        >
          <Image
            key={index}
            src={photo.image}
            alt={photo.alt}
            sizes="(min-width: 1200px) 1100px, 92vw"
            style={{
              width: `min(100%, var(--room) * ${width / height})`,
              aspectRatio: `${width} / ${height}`,
            }}
            // The colour holds the photo's place while it loads.
            className="h-auto bg-card"
          />
        </div>
        <p aria-live="polite" className="sr-only">
          {photo.alt}
        </p>
        <div className="pointer-events-none z-1 flex min-h-[3em] items-start justify-between gap-6 sideways:absolute sideways:inset-x-0 sideways:bottom-0 sideways:items-end [&_button]:pointer-events-auto">
          {caption && (
            <figcaption className="text-[18px] text-soft sideways:max-w-[100px] sideways:text-[15px] md:text-[20px]">
              {caption}
            </figcaption>
          )}
          <div className="ml-auto flex gap-2">
            <IconButton
              label="Previous photo"
              path="M15 5l-7 7 7 7"
              onClick={() => move(-1)}
            />
            <IconButton
              label="Next photo"
              path="M9 5l7 7-7 7"
              onClick={() => move(1)}
            />
          </div>
        </div>
      </figure>
    </dialog>
  );
}

type IconButtonProps = { label: string; path: string; onClick: () => void };

function IconButton({ label, path, onClick }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-11 cursor-pointer place-items-center bg-card text-lime transition-colors hover:bg-wine focus-visible:-outline-offset-2"
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        aria-hidden
      >
        <path d={path} />
      </svg>
    </button>
  );
}
