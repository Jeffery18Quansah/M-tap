"use client";

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { places } from "./places";

// The sticky header is 4rem; the stack pins just under it.
const PIN_TOP = 80;
// How far each card behind the top one peeks out to the right (in % of the card's width) and how
// much smaller it is.
const PEEK_PCT = 4;
const PEEK_SCALE = 0.05;
// Scrolling used up per card change, as a share of the screen height.
const SCROLL_PER_CARD = 0.45;

// Phones: the places as a stack of cards that pins under the header while you scroll. The cards
// move with the scroll itself: the top one slides off to the left as the next rises into its place,
// and the page only moves on after the last card. Scrolling back up plays it in reverse.
export function PlacesStack() {
  // state
  const [active, setActive] = useState(0);

  // hooks
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef<HTMLDivElement>(null);
  // Where the pin starts (page offset) and how much scrolling it lasts; measured, not read per frame.
  const layout = useRef({ start: 0, range: 1 });
  const progress = useMotionValue(0);
  // Light smoothing: follows the finger closely but irons out uneven scroll events.
  const smooth = useSpring(progress, {
    stiffness: 420,
    damping: 48,
    mass: 0.25,
  });
  const { scrollY } = useScroll();

  // variables
  const count = places.length;
  const steps = count - 1;

  // functions
  const update = (y: number) => {
    const { start, range } = layout.current;
    progress.set(Math.min(1, Math.max(0, (y - start) / range)));
  };

  useLayoutEffect(() => {
    const measure = () => {
      const wrapper = wrapperRef.current;
      const pinned = pinnedRef.current;
      if (!wrapper || !pinned) return;
      const top = wrapper.getBoundingClientRect().top + window.scrollY;
      layout.current = {
        start: top - PIN_TOP,
        range: Math.max(1, wrapper.offsetHeight - pinned.offsetHeight),
      };
      update(window.scrollY);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useMotionValueEvent(scrollY, "change", update);
  useMotionValueEvent(smooth, "change", (value) =>
    setActive(Math.round(value * steps)),
  );

  return (
    <div ref={wrapperRef}>
      <div ref={pinnedRef} className="sticky" style={{ top: PIN_TOP }}>
        <h2 className="text-3xl font-extrabold tracking-tight text-black">
          Pay where you already go
        </h2>
        <ul
          className="mt-6 grid"
          style={{ paddingRight: `${PEEK_PCT * steps}%` }}
        >
          {places.map(({ label, Scene }, i) => (
            <StackCard
              key={label}
              index={i}
              steps={steps}
              progress={smooth}
              isTop={i === active}
            >
              <Scene className="pointer-events-none w-full bg-surface-soft" />
              <p className="px-5 py-4 font-medium text-black">{label}</p>
            </StackCard>
          ))}
        </ul>
        <div className="mt-4 flex justify-center gap-1.5" aria-hidden="true">
          {places.map(({ label }, i) => (
            <span
              key={label}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? "w-6 bg-text-primary" : "w-1.5 bg-neutral-300"}`}
            />
          ))}
        </div>
      </div>
      {/* The scrolling the stack uses up while it is pinned. */}
      <div style={{ height: `${steps * SCROLL_PER_CARD * 100}svh` }} />
    </div>
  );
}

interface StackCardInterface {
  index: number;
  steps: number;
  progress: MotionValue<number>;
  isTop: boolean;
  children: ReactNode;
}

function StackCard({
  index,
  steps,
  progress,
  isTop,
  children,
}: StackCardInterface) {
  // Where this card is in the deal: below 0 it waits behind the top card (-1 is one card back),
  // 0 is on top, and 0 to 1 is leaving to the left. The last card never leaves.
  const position = useTransform(progress, (value) => value * steps - index);
  const leaving = (p: number) =>
    index === steps ? 0 : Math.min(Math.max(p, 0), 1);
  const x = useTransform(position, (p) =>
    p < 0 ? `${-p * PEEK_PCT}%` : `${-leaving(p) * 112}%`,
  );
  const scale = useTransform(position, (p) =>
    p < 0 ? 1 + p * PEEK_SCALE : 1 - leaving(p) * 0.04,
  );
  const rotate = useTransform(position, (p) => -leaving(p) * 7);

  return (
    <motion.li
      aria-hidden={!isTop}
      className="overflow-hidden rounded-[1.75rem] border border-border-default bg-white shadow-[0_10px_30px_-12px_rgba(0,0,0,0.18)] [grid-area:1/1]"
      style={{
        x,
        scale,
        rotate,
        zIndex: steps + 1 - index,
        transformOrigin: "right center",
        willChange: "transform",
      }}
    >
      {children}
    </motion.li>
  );
}
