"use client";

import { motion, useReducedMotion, type PanInfo } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

import { easeOut } from "./marketing-motion";
import { places } from "./places";

const AUTO_MS = 3600;
// How far each card behind the top one peeks out to the right, and how much smaller it is.
const PEEK_PX = 14;
const PEEK_SCALE = 0.05;
const SWIPE_PX = 70;

// Phones: the places as a stack of cards. The top one is swiped (or slides on its own) off to the
// left, and the next is already showing behind it; the swiped card then tucks in at the back.
export function PlacesStack() {
  // state
  const [top, setTop] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);

  // hooks
  const reduceMotion = useReducedMotion();
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // variables
  const count = places.length;

  // functions
  const go = useCallback(
    (step: 1 | -1) => {
      setDirection(step);
      setTop((current) => (current + step + count) % count);
    },
    [count],
  );

  const pauseForAWhile = () => {
    setPaused(true);
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setPaused(false), AUTO_MS * 2);
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    pauseForAWhile();
    if (info.offset.x < -SWIPE_PX || info.velocity.x < -400) go(1);
    else if (info.offset.x > SWIPE_PX || info.velocity.x > 400) go(-1);
  };

  useEffect(() => {
    if (paused || reduceMotion) return;
    const id = setInterval(() => go(1), AUTO_MS);
    return () => clearInterval(id);
  }, [paused, reduceMotion, go]);

  useEffect(() => () => {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
  }, []);

  return (
    <div>
      <ul className="grid" style={{ paddingRight: PEEK_PX * (count - 1) }} aria-roledescription="carousel">
        {places.map(({ label, Scene }, i) => {
          // 0 is the top card, count - 1 the one at the very back.
          const depth = (i - top + count) % count;
          const isTop = depth === 0;
          // Going forward, the card that was on top is now at the back: it leaves to the left first.
          const justLeft = direction === 1 && depth === count - 1;
          const restX = depth * PEEK_PX;
          const restScale = 1 - depth * PEEK_SCALE;

          return (
            <motion.li
              key={label}
              aria-hidden={!isTop}
              className="overflow-hidden rounded-[1.75rem] border border-border-default bg-white shadow-[0_10px_30px_-12px_rgba(0,0,0,0.18)] [grid-area:1/1] touch-pan-y select-none"
              style={{ zIndex: count - depth, transformOrigin: "right center" }}
              initial={false}
              animate={
                justLeft
                  ? { x: [null, "-115%", restX], scale: [null, 0.96, restScale], rotate: [null, -6, 0] }
                  : { x: restX, scale: restScale, rotate: 0 }
              }
              transition={justLeft ? { duration: 0.75, times: [0, 0.45, 1], ease: easeOut } : { duration: 0.5, ease: easeOut }}
              drag={isTop ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.85}
              onDragStart={pauseForAWhile}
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
              pauseForAWhile();
              setDirection(1);
              setTop(i);
            }}
            className={`h-1.5 rounded-full transition-all duration-300 ${i === top ? "w-6 bg-black" : "w-1.5 bg-neutral-300"}`}
          />
        ))}
      </div>
    </div>
  );
}
