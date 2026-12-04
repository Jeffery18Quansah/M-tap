"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

import { appLinks } from "@/lib/app-links";

import { easeOut } from "./marketing-motion";
import { HeroScene } from "./hero-scene";

const promises = ["Works on any phone", "No app to install", "Your PIN stays with you"];

// One word per span, so the headline can rise in word by word.
function Words({ text, startIndex }: { text: string; startIndex: number }) {
  return text.split(" ").map((word, index) => (
    <span key={`${word}-${index}`} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
      <motion.span
        className="inline-block"
        initial={{ y: "105%" }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, delay: 0.08 * (startIndex + index), ease: easeOut }}
      >
        {word}&nbsp;
      </motion.span>
    </span>
  ));
}

export function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 pt-10 pb-16 sm:px-8 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pt-16 lg:pb-24">
        <div className="max-w-[580px]">
          <h1 className="text-[clamp(2.6rem,5.6vw,4.6rem)] leading-[0.98] font-semibold tracking-[-0.02em] text-black">
            <span className="block">
              <Words text="One small tap." startIndex={0} />
            </span>
            <span className="block">
              <Words text="A" startIndex={3} />
              <span className="relative inline-block">
                <motion.span
                  className="absolute inset-x-0 bottom-[0.12em] -z-10 h-[0.32em] origin-left rounded-sm bg-brand-yellow"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.7, delay: 0.75, ease: easeOut }}
                  aria-hidden="true"
                />
                <Words text="simpler" startIndex={4} />
              </span>
              <Words text="way to pay." startIndex={5} />
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55, ease: easeOut }}
            className="mt-7 max-w-[500px] text-base leading-7 text-neutral-700 sm:text-lg sm:leading-8"
          >
            Tap your M-Tap card at the counter (or a sticker on your phone) and approve with your MoMo PIN. No cash,
            no dialling codes, no merchant numbers to type.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.7, ease: easeOut }}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <Link
              href={appLinks.activate}
              className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-black px-7 text-[15px] font-semibold text-white transition-colors hover:bg-neutral-800 focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Activate your card
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <a
              href={appLinks.wallet}
              className="group inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-7 text-[15px] font-semibold text-black transition-colors hover:border-black focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Open M-Tap Wallet
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.95 }}
            className="mt-8 flex flex-wrap gap-y-2 text-sm font-medium text-neutral-600"
          >
            {promises.map((promise) => (
              // Plain text with a thin divider between items, no icons.
              <li key={promise} className="border-neutral-300 not-last:mr-4 not-last:border-r not-last:pr-4">
                {promise}
              </li>
            ))}
          </motion.ul>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.2, ease: easeOut }}
          className="relative mx-auto w-full max-w-[600px]"
        >
          <HeroScene />
        </motion.div>
      </div>
    </section>
  );
}
