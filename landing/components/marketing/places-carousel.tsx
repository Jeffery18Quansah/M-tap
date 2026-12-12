"use client";

import { useRef, useState } from "react";

import { places } from "./places";

// Phones: the places as a row of cards you swipe through sideways. Each card snaps into place, the next one
// peeks in from the right so it's clear there's more, and the dots follow along.
export function PlacesCarousel() {
  // state
  const [active, setActive] = useState(0);

  // hooks
  const listRef = useRef<HTMLUListElement>(null);

  // functions
  const handleScroll = () => {
    const list = listRef.current;
    const card = list?.firstElementChild as HTMLElement | null;
    if (!list || !card) return;
    const step = card.offsetWidth + 12; // card width plus the gap
    setActive(Math.min(places.length - 1, Math.max(0, Math.round(list.scrollLeft / step))));
  };

  const goTo = (index: number) => {
    const card = listRef.current?.children[index] as HTMLElement | undefined;
    card?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
  };

  return (
    <div>
      <ul
        ref={listRef}
        onScroll={handleScroll}
        aria-label="Places you can pay with M-Tap"
        className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {places.map(({ label, Scene }) => (
          <li
            key={label}
            className="w-[84%] shrink-0 snap-start overflow-hidden rounded-[1.75rem] border border-border-default bg-white"
          >
            <Scene className="pointer-events-none w-full bg-surface-soft" />
            <p className="px-5 py-4 font-medium text-black">{label}</p>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-center gap-1.5">
        {places.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Show ${label}`}
            aria-current={i === active}
            className="flex h-6 items-center px-0.5"
          >
            <span
              className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? "w-6 bg-text-primary" : "w-1.5 bg-neutral-300"}`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
