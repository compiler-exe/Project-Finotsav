"use client";

import Image from "next/image";
import { useState } from "react";
import { PhotoRow } from "@/components/PhotoRow";
import { featuredPhoto, photoRows } from "@/content/gallery";

const ALL = "All";
const filters = [ALL, ...photoRows.map(({ title }) => title)];

export function GalleryContent() {
  const [selected, setSelected] = useState(ALL);
  const rows = photoRows.filter(
    ({ title }) => selected === ALL || selected === title,
  );

  return (
    <div className="flex flex-col gap-14 pt-5 pb-20 md:gap-20 md:pb-[120px]">
      <div className="page-width flex flex-wrap gap-2.5 md:gap-3.5">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            aria-pressed={filter === selected}
            onClick={() => setSelected(filter)}
            className={`cursor-pointer px-5 py-[11px] text-[18px] font-bold transition-colors md:px-6 md:py-[13px] md:text-[20px] ${
              filter === selected
                ? "bg-lime text-ink"
                : "bg-card text-paper hover:text-lime"
            }`}
          >
            {filter}
          </button>
        ))}
      </div>
      {selected === ALL && (
        <figure className="page-width flex flex-col gap-3.5">
          <Image
            src={featuredPhoto.image}
            alt={featuredPhoto.alt}
            sizes="(min-width: 1440px) 1240px, 100vw"
            className="h-auto w-full"
          />
          <figcaption className="min-h-[26px] text-[18px] text-soft md:text-[20px]">
            {featuredPhoto.caption}
          </figcaption>
        </figure>
      )}
      {rows.map((row) => (
        <PhotoRow key={row.title} {...row} />
      ))}
    </div>
  );
}
