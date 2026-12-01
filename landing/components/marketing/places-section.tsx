"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { Pause, Play } from "lucide-react";

import { CanteenScene, MarketScene, TrotroScene } from "@/components/illustrations/scenes";

import { Reveal, easeOut } from "./marketing-motion";

interface Place {
  title: string;
  body: string;
  background: string;
  Scene: ComponentType<{ className?: string }>;
}

const places: Place[] = [
  { title: "Campus canteens", body: "Lunch in the queue between lectures.", background: "bg-[#FFF6D6]", Scene: CanteenScene },
  { title: "Trotro and shuttles", body: "Fares paid without hunting for change.", background: "bg-[#E7F8F2]", Scene: TrotroScene },
  { title: "Open-air markets", body: "From tomatoes to phone credit.", background: "bg-[#EDF4FF]", Scene: MarketScene },
];

// How long each place stays on screen on phones.
const INTERVAL_MS = 3500;

function PlaceCard({ place }: { place: Place }) {
  return (
    <article className={`flex h-full flex-col overflow-hidden rounded-[1.75rem] ${place.background}`}>
      <place.Scene className="h-auto w-full" />
      <div className="px-5 pb-6">
        <h3 className="text-xl font-bold text-black">{place.title}</h3>
        <p className="mt-1 text-sm leading-6 text-neutral-600">{place.body}</p>
      </div>
    </article>
  );
}

// Phones: one place at a time, in the same spot. The next one fades in over the current one.
function PlaceRotator() {
  // state
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // hooks
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { amount: 0.5 });
  const prefersReducedMotion = useReducedMotion();

  // variables
  // Only changes on its own while visible, and never for people who asked for less motion.
  const isPlaying = isInView && !isPaused && !prefersReducedMotion;
  const place = places[activeIndex];

  // effect
  useEffect(() => {
    if (!isPlaying) return;

    const timer = setTimeout(() => setActiveIndex((index) => (index + 1) % places.length), INTERVAL_MS);

    return () => clearTimeout(timer);
  }, [activeIndex, isPlaying]);

  return (
    <div ref={ref} className="md:hidden">
      {/* Both cards share one grid cell while they swap, so the height never jumps. */}
      <div className="grid" aria-live={isPlaying ? "off" : "polite"}>
        <AnimatePresence initial={false}>
          <motion.div
            key={place.title}
            className="col-start-1 row-start-1"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.55, ease: easeOut }}
          >
            <PlaceCard place={place} />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-5 flex items-center gap-3">
        <div className="flex flex-1 gap-2">
          {places.map((item, index) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show ${item.title}`}
              aria-current={index === activeIndex}
              className="flex h-6 flex-1 items-center focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none"
            >
              <span className="block h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
                {index < activeIndex && <span className="block h-full w-full bg-black" />}
                {index === activeIndex && (
                  <motion.span
                    // Restarts for each place; fills while that place is showing.
                    key={`${activeIndex}-${isPlaying}`}
                    className="block h-full origin-left bg-black"
                    initial={{ scaleX: isPlaying ? 0 : 1 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: isPlaying ? INTERVAL_MS / 1000 : 0, ease: "linear" }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
        {!prefersReducedMotion && (
          <button
            type="button"
            onClick={() => setIsPaused((paused) => !paused)}
            aria-label={isPaused ? "Play" : "Pause"}
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-200 text-black focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none"
          >
            {isPaused ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
          </button>
        )}
      </div>
    </div>
  );
}

export function PlacesSection() {
  return (
    <section aria-labelledby="places-title" className="py-20 sm:py-28">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Reveal className="max-w-[620px]">
          <h2 id="places-title" className="text-4xl leading-[1.05] font-semibold tracking-[-0.01em] text-black sm:text-5xl">
            Made for the places people still pay in cash.
          </h2>
        </Reveal>

        <Reveal delay={0.1} className="mt-12">
          <PlaceRotator />

          {/* Tablets and desktop: all three side by side. */}
          <div className="hidden gap-4 md:grid md:grid-cols-3">
            {places.map((item) => (
              <motion.div key={item.title} whileHover={{ y: -6 }} transition={{ duration: 0.35, ease: easeOut }}>
                <PlaceCard place={item} />
              </motion.div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
