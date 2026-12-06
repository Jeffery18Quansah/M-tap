"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

import { appLinks } from "@/lib/app-links";

import { easeOut } from "./marketing-motion";
import { TapDemo } from "./tap-demo";

const headline = ["Tap.", "PIN.", "Paid."];

// The whole pitch in three words, two ways in, and a payment you can play.
export function HeroSection() {
  return (
    <section id="top" className="px-3 pt-2 sm:px-5">
      <div className="mx-auto grid max-w-[1320px] items-center gap-10 overflow-hidden rounded-[2rem] bg-brand-yellow px-5 pt-12 pb-5 sm:rounded-[2.75rem] sm:px-10 sm:pt-16 sm:pb-10 lg:grid-cols-[1.1fr_1fr] lg:gap-6 lg:py-14 lg:pr-10 lg:pl-16">
        <div>
          <h1 className="text-[clamp(4rem,13vw,9.5rem)] leading-[0.86] font-bold tracking-[-0.045em] text-black">
            {headline.map((word, index) => (
              <span key={word} className="block overflow-hidden pb-[0.04em]">
                <motion.span
                  className="block"
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, delay: 0.12 * index, ease: easeOut }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.55 }}>
            <p className="mt-7 max-w-[420px] text-lg leading-7 text-black/75 sm:text-xl sm:leading-8">
              Pay at the counter with your M-Tap card and your MoMo PIN. No codes to dial, no numbers to type.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href={appLinks.activate}
                className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-black px-8 whitespace-nowrap text-base font-semibold text-white transition-colors hover:bg-neutral-800 focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:ring-offset-brand-yellow focus-visible:outline-none"
              >
                Activate your card
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <a
                href={appLinks.merchantRegister}
                className="inline-flex min-h-14 items-center justify-center rounded-full border-2 border-black px-8 whitespace-nowrap text-base font-semibold text-black transition-colors hover:bg-black hover:text-white focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:ring-offset-brand-yellow focus-visible:outline-none"
              >
                Register your shop
              </a>
            </div>

            <p className="mt-6 text-sm font-medium text-black/60">Works with MTN MoMo, Telecel Cash and AT Money.</p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.25, ease: easeOut }}
          className="mx-auto w-full max-w-[480px]"
        >
          <TapDemo />
        </motion.div>
      </div>
    </section>
  );
}
