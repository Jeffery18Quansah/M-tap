"use client";

import {
  motion,
  useMotionValueEvent,
  useScroll,
  type PanInfo,
} from "motion/react";
import { useRef, useState } from "react";

import { easeOut } from "./marketing-motion";
import { places } from "./places";

// How far each card behind the top one peeks out to the right, and how much smaller it is.
const PEEK_PX = 14;
const PEEK_SCALE = 0.05;
const SWIPE_PX = 70;

// Phones: the places as a stack of cards. The section pins to the screen while the page scrolls
// through it: each stretch of scrolling sends the top card off to the left, with the next already
// showing behind it, and only after the last card does the page move on. Scrolling back up brings
// them back. The top card can also be swiped either way.
export function PlacesStack() {
  // state
  const [top, setTop] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  // hooks
  const ref = useRef<HTMLDivElement>(null);
  const lastScrollStep = useRef(0);
  // 0 when the pinned section reaches the top of the screen, 1 when it is about to let go.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  // variables
  const count = places.length;

  // functions
  const show = (next: number, step: 1 | -1) => {
    setDirection(step);
    setTop((next + count) % count);
  };

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    // The first card holds for a moment before the first change, the last one until the end.
    const step = Math.min(
      count - 1,
      Math.max(0, Math.floor(progress * (count - 1) + 0.35)),
    );
    if (step === lastScrollStep.current) return;
    show(step, step > lastScrollStep.current ? 1 : -1);
    lastScrollStep.current = step;
  });

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -SWIPE_PX || info.velocity.x < -400) show(top + 1, 1);
    else if (info.offset.x > SWIPE_PX || info.velocity.x > 400)
      show(top - 1, -1);
  };

  return (
    // Tall wrapper: the extra height is the scrolling the stack uses up, about 60% of a screen a card.
    <div ref={ref} style={{ height: `calc(100svh + ${(count - 1) * 60}svh)` }}>
      <div className="sticky top-0 flex h-svh flex-col justify-center pt-16 pb-24">
        <h2 className="mb-8 text-3xl font-extrabold tracking-tight text-black">
          Pay where you already go
        </h2>
        <ul
          className="grid"
          style={{ paddingRight: PEEK_PX * (count - 1) }}
          aria-roledescription="carousel"
        >
          {places.map(({ label, Scene }, i) => {
            // 0 is the top card, count - 1 the one at the very back.
            const depth = (i - top + count) % count;
            const isTop = depth === 0;
            // Going forward, the card that was on top is now at the back: it leaves to the left first.
            const justLeft = direction === 1 && depth === count - 1;
            // Going back, the card coming to the top slides in from the left.
            const justReturned = direction === -1 && isTop;
            const restX = depth * PEEK_PX;
            const restScale = 1 - depth * PEEK_SCALE;

            return (
              <motion.li
                key={label}
                aria-hidden={!isTop}
                className="overflow-hidden rounded-[1.75rem] border border-border-default bg-white shadow-[0_10px_30px_-12px_rgba(0,0,0,0.18)] [grid-area:1/1] touch-pan-y select-none"
                style={{
                  zIndex: count - depth,
                  transformOrigin: "right center",
                }}
                initial={false}
                animate={
                  justLeft
                    ? {
                        x: [null, "-115%", restX],
                        scale: [null, 0.96, restScale],
                        rotate: [null, -6, 0],
                      }
                    : justReturned
                      ? { x: ["-115%", 0], scale: [0.96, 1], rotate: [-6, 0] }
                      : { x: restX, scale: restScale, rotate: 0 }
                }
                transition={
                  justLeft
                    ? { duration: 0.75, times: [0, 0.45, 1], ease: easeOut }
                    : { duration: justReturned ? 0.6 : 0.5, ease: easeOut }
                }
                drag={isTop ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.85}
                onDragEnd={onDragEnd}
              >
                <Scene className="pointer-events-none w-full bg-surface-soft" />
                <p className="px-5 py-4 font-medium text-black">{label}</p>
              </motion.li>
            );
          })}
        </ul>

        <div className="mt-4 flex justify-center gap-1.5">
          {places.map(({ label }, i) => (
            <button
              key={label}
              type="button"
              aria-label={`Show ${label}`}
              aria-current={i === top}
              onClick={() => {
                show(i, i >= top ? 1 : -1);
              }}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === top ? "w-6 bg-black" : "w-1.5 bg-neutral-300"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
