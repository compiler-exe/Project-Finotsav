"use client";

import Image from "next/image";
import { type KeyboardEvent, useEffect, useRef } from "react";
import { gallerySlots } from "@/content/gallery";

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

  if (!photo) return null;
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
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto max-h-none max-w-none bg-transparent text-paper backdrop:bg-ink/92"
    >
      <figure className="flex w-max max-w-[92vw] flex-col gap-3">
        <div className="flex items-center justify-between gap-6">
          <span className="text-[18px] font-bold text-lime md:text-[22px]">
            {tag}
          </span>
          <IconButton label="Close" path="M5 5l14 14M19 5L5 19" onClick={onClose} />
        </div>
        <Image
          key={index}
          src={photo.image}
          alt={photo.alt}
          sizes="92vw"
          className="mx-auto h-auto max-h-[68svh] w-auto max-w-full"
        />
        <div className="flex items-center justify-between gap-6">
          <figcaption className="text-[18px] text-soft md:text-[20px]">
            {caption}
          </figcaption>
          <div className="flex gap-2">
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
