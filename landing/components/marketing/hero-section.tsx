"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";

import { appLinks } from "@/lib/app-links";
import { networks } from "@/lib/networks";

import { easeOut } from "./marketing-motion";
import { HeroScene } from "./hero-scene";
import { buttons } from "./buttons";

// One line of pitch, two ways in, and the counter scene playing a payment.
export function HeroSection() {
  return (
    <section className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 pt-8 pb-16 sm:px-8 sm:pt-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:pt-16 lg:pb-24">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: easeOut }}
      >
        <h1 className="text-[clamp(2.75rem,6.2vw,4.75rem)] leading-[1] font-extrabold tracking-tight text-black">
          Pay with one tap.
        </h1>
        <p className="mt-5 max-w-[440px] text-lg leading-8 text-neutral-700">
          Tap your M-Tap card at the counter, then approve with your MoMo PIN.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href={appLinks.activate} className={buttons.primary}>
            Activate your card
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
          <a href={appLinks.merchantRegister} className={buttons.outline}>
            Register your shop
          </a>
        </div>

        <div className="mt-8 flex items-center gap-3">
          <div className="flex -space-x-2">
            {networks.map((network) => (
              <span
                key={network.value}
                className={`flex size-9 items-center justify-center overflow-hidden rounded-full ring-2 ring-surface-page ${network.tile}`}
              >
                <Image src={network.logo} alt="" width={28} height={28} className="size-6 object-contain" />
              </span>
            ))}
          </div>
          <p className="text-sm text-neutral-500">Works with MTN, Telecel and AT</p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.1, ease: easeOut }}
      >
        <HeroScene />
      </motion.div>
    </section>
  );
}
