"use client";

import Image from "next/image";
import {
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  useRef,
} from "react";
import { PHOTOS_PER_ROW, type PhotoRowContent } from "@/content/gallery";

/** Mouse travel, in pixels, before a press counts as a drag and not a click. */
const DRAG_THRESHOLD = 5;
/** Phones show the row at this fraction of its desktop height. */
const PHONE_SCALE = 0.55;

const positions = Array.from({ length: PHOTOS_PER_ROW }, (_, index) => index);

export function PhotoRow({
  title,
  height,
  photos,
  placeholder,
}: PhotoRowContent) {
  const { listRef, showPhoto, dragHandlers } = usePhotoScroller();

  const showNextPhoto = (event: MouseEvent<HTMLUListElement>) => {
    const item = (event.target as Element).closest("li");
    if (!item) return;
    const index = [...event.currentTarget.children].indexOf(item);
    showPhoto((index + 1) % PHOTOS_PER_ROW);
  };

  const rowHeights = {
    "--photo-height": `${height}px`,
    "--photo-height-phone": `${height * PHONE_SCALE}px`,
  } as CSSProperties;

  return (
    <section className="flex flex-col gap-6" style={rowHeights}>
      <div className="page-width flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="font-heading text-[28px] font-extrabold text-pink md:text-[36px]">
          {title}
        </h2>
        <div className="grid w-max grid-cols-5 gap-2 sm:grid-cols-10">
          {positions.map((index) => (
            <button
              key={index}
              type="button"
              aria-label={`${title}, photo ${index + 1}`}
              onClick={() => showPhoto(index)}
              className="size-11 cursor-pointer bg-card text-[18px] font-bold text-lime transition-colors hover:bg-wine"
            >
              {index + 1}
            </button>
          ))}
        </div>
      </div>
      <div
        role="group"
        aria-label={`${title} photos`}
        tabIndex={0}
        className="@container cursor-grab overflow-x-auto pb-1.5 [scrollbar-width:none] focus-visible:-outline-offset-2 active:cursor-grabbing"
        {...dragHandlers}
      >
        <ul
          ref={listRef}
          onClick={showNextPhoto}
          className="page-bleed flex w-max gap-5 select-none"
        >
          {positions.map((index) => {
            const photo = photos[index];
            const image = photo?.image ?? placeholder;
            return (
              <li key={index} className="flex shrink-0 flex-col gap-3">
                <Image
                  src={image}
                  alt={photo?.alt ?? ""}
                  draggable={false}
                  sizes="(min-width: 768px) 600px, 340px"
                  className={`w-auto max-w-none ${
                    photo
                      ? "h-(--photo-height-phone) md:h-(--photo-height)"
                      : // The dashed outline sits 1px outside the box.
                        "-m-px h-[calc(var(--photo-height-phone)+2px)] md:h-[calc(var(--photo-height)+2px)]"
                  }`}
                />
                <p
                  className={`min-h-[26px] text-[18px] md:text-[20px] ${
                    photo ? "text-soft" : "text-lilac"
                  }`}
                >
                  {photo ? photo.caption : "Photo goes here"}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Moves a row on request or by mouse drag. Touch swipes use native scrolling. */
function usePhotoScroller() {
  const listRef = useRef<HTMLUListElement>(null);
  const drag = useRef<{ startX: number; startScroll: number } | null>(null);
  const wasDragged = useRef(false);

  const showPhoto = (index: number) => {
    const list = listRef.current;
    const scroller = list?.parentElement;
    const item = list?.children[index];
    if (!list || !scroller || !item) return;

    const contentStart = parseFloat(getComputedStyle(list).paddingLeft);
    const itemStart =
      item.getBoundingClientRect().left - list.getBoundingClientRect().left;
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.scrollTo({
      left: itemStart - contentStart,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  };

  const endDrag = () => {
    drag.current = null;
  };

  const dragHandlers = {
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      wasDragged.current = false;
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      drag.current = {
        startX: event.clientX,
        startScroll: event.currentTarget.scrollLeft,
      };
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      if (!drag.current) return;
      const distance = event.clientX - drag.current.startX;
      if (!wasDragged.current && Math.abs(distance) < DRAG_THRESHOLD) return;
      if (!wasDragged.current) {
        wasDragged.current = true;
        // Keeps the drag going when the pointer leaves the row.
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      event.currentTarget.scrollLeft = drag.current.startScroll - distance;
    },
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onClickCapture: (event: MouseEvent<HTMLDivElement>) => {
      // Releasing a drag also fires a click; it must not advance the row.
      if (wasDragged.current) event.stopPropagation();
      wasDragged.current = false;
    },
  };

  return { listRef, showPhoto, dragHandlers };
}
