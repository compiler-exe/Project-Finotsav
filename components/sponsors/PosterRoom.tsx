"use client";

import { type ReactNode, useEffect, useRef } from "react";

/** The room around the posters. Its animations pause while it is off screen. */
export function PosterRoom({ children }: { children: ReactNode }) {
  const roomRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const room = roomRef.current;
    if (!room) return;
    const observer = new IntersectionObserver(([{ isIntersecting }]) => {
      room.toggleAttribute("data-off-screen", !isIntersecting);
    });
    observer.observe(room);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={roomRef}
      className="poster-room relative isolate overflow-hidden bg-ink"
    >
      {children}
    </section>
  );
}
