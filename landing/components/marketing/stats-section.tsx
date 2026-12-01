"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { Reveal } from "./marketing-motion";

// Figures from the market research in the M-Tap master specification.
const stats = [
  { value: 90, prefix: "", suffix: "%+", isRange: false, label: "of adults in urban Ghana have mobile money" },
  { value: 80, prefix: "", suffix: "%+", isRange: false, label: "of counter payments at canteens, stations and markets are still cash" },
  { value: 75, prefix: "45–", suffix: "s", isRange: true, label: "to pay by dialling USSD codes at a busy counter" },
];

// Counts up from zero the first time the number scrolls into view.
function CountUp({ value, prefix, suffix }: { value: number; prefix: string; suffix: string }) {
  // state
  const [shown, setShown] = useState(0);

  // hooks
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.6 });
  const prefersReducedMotion = useReducedMotion();

  // effect
  useEffect(() => {
    if (!isInView) return;

    const controls = animate(0, value, {
      duration: prefersReducedMotion ? 0 : 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setShown(Math.round(latest)),
    });

    return () => controls.stop();
  }, [isInView, value, prefersReducedMotion]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {shown}
      {suffix}
    </span>
  );
}

export function StatsSection() {
  return (
    <section aria-label="Why M-Tap" className="border-y border-neutral-100 bg-white">
      <div className="mx-auto grid max-w-[1200px] divide-y divide-neutral-100 px-5 sm:px-8 md:grid-cols-3 md:divide-x md:divide-y-0">
        {stats.map((stat, index) => (
          <Reveal key={stat.label} delay={index * 0.1} className="py-8 md:px-8 md:py-12 md:first:pl-0 md:last:pr-0">
            <p className="text-5xl font-semibold tracking-tight text-black sm:text-6xl">
              {/* A range reads oddly while counting, so it is shown as is. */}
              {stat.isRange ? (
                <span className="tabular-nums">
                  {stat.prefix}
                  {stat.value}
                  {stat.suffix}
                </span>
              ) : (
                <CountUp value={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
              )}
            </p>
            <p className="mt-3 max-w-[280px] text-sm leading-6 text-neutral-600">{stat.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
