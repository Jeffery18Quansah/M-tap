"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

import { Sticker, TapWaves, palette } from "@/components/illustrations/kit";
import { appLinks } from "@/lib/app-links";

import { Reveal } from "./marketing-motion";

// A big sticker that gently floats, with the contactless waves pulsing above it.
function FloatingSticker() {
  return (
    <svg viewBox="0 0 240 240" className="h-auto w-48 sm:w-60" aria-hidden="true">
      <motion.g
        animate={{ opacity: [0.2, 1, 0.2] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <TapWaves x={120} y={58} color={palette.ink} scale={1.4} />
      </motion.g>
      <motion.g
        animate={{ y: [0, -10, 0], rotate: [-6, 4, -6] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "120px 150px" }}
      >
        <circle cx="120" cy="156" r="70" fill="rgba(0,0,0,0.08)" />
        <circle cx="120" cy="148" r="72" fill={palette.ink} />
        <Sticker x={120} y={148} r={58} />
      </motion.g>
    </svg>
  );
}

export function ClosingSection() {
  return (
    <section className="px-5 pb-20 sm:px-8 sm:pb-28">
      <Reveal className="mx-auto max-w-[1200px]">
        <div className="relative grid items-center gap-8 overflow-hidden rounded-[2.5rem] bg-brand-yellow px-6 py-12 sm:px-12 sm:py-16 md:grid-cols-[1fr_auto] lg:px-16">
          <div className="max-w-[560px]">
            <h2 className="text-4xl leading-[1.02] font-semibold tracking-[-0.01em] text-black sm:text-6xl">
              Got your M-Tap card?
            </h2>
            <p className="mt-5 max-w-[440px] text-base leading-7 text-black/75 sm:text-lg">
              Link it to your mobile money number in a few steps, then pay with a tap wherever you see M-Tap.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href={appLinks.activate}
                className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-black px-7 text-[15px] font-semibold text-white transition-colors hover:bg-neutral-800 focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:ring-offset-brand-yellow focus-visible:outline-none"
              >
                Activate your card
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <a
                href={appLinks.wallet}
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-black/20 px-7 text-[15px] font-semibold text-black transition-colors hover:border-black focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none"
              >
                Open M-Tap Wallet
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="flex justify-center md:pr-4">
            <FloatingSticker />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
