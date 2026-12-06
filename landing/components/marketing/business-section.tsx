"use client";

import { ArrowUpRight, Phone } from "lucide-react";
import { motion } from "motion/react";

import { appLinks } from "@/lib/app-links";

import { Reveal, easeOut } from "./marketing-motion";

const ussdSteps = ["Dial the USSD code", "Choose “Pay merchant”", "Type the merchant code", "Type the amount", "Enter your PIN", "Wait for the SMS"];
const mtapSteps = ["Merchant keys in the amount", "Customer taps their phone", "Customer enters their PIN"];

interface StepListInterface {
  steps: string[];
  isHighlight?: boolean;
}

// Each line ticks in one after another when the list scrolls into view.
function StepList({ steps, isHighlight = false }: StepListInterface) {
  return (
    <motion.ol
      className="flex flex-col gap-2.5"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.5 }}
      transition={{ staggerChildren: isHighlight ? 0.22 : 0.14, delayChildren: 0.2 }}
    >
      {steps.map((step, index) => (
        <motion.li
          key={step}
          variants={{ hidden: { opacity: 0, x: -12 }, shown: { opacity: 1, x: 0 } }}
          transition={{ duration: 0.45, ease: easeOut }}
          className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium ${
            isHighlight ? "bg-brand-yellow text-black" : "bg-white/[0.06] text-white/75"
          }`}
        >
          <span
            className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              isHighlight ? "bg-black text-brand-yellow" : "bg-white/10 text-white/70"
            }`}
          >
            {index + 1}
          </span>
          {step}
        </motion.li>
      ))}
    </motion.ol>
  );
}

export function BusinessSection() {
  return (
    <section id="for-business" className="scroll-mt-20 bg-black py-20 text-white sm:py-28">
      <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <Reveal>
          <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.01em] sm:text-5xl">
            Keep the queue moving at rush hour.
          </h2>
          <p className="mt-6 max-w-[480px] text-base leading-7 text-white/70">
            Paying by USSD at a busy counter takes 45 to 75 seconds of dialling and typing. With M-Tap, you key in the
            amount, the customer taps, and their phone does the rest. The pod chimes when the money is in.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href={appLinks.merchantRegister}
              className="group inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-brand-yellow px-7 text-[15px] font-semibold text-black transition-colors hover:bg-brand-yellow-hover focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-none"
            >
              Register your shop
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </a>
            <a
              href={appLinks.contactPhone}
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-white/20 px-7 text-[15px] font-semibold text-white transition-colors hover:border-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              <Phone className="size-4" aria-hidden="true" />
              Talk to us about a pod
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="grid items-start gap-4 sm:grid-cols-2">
          <div className="rounded-[1.75rem] border border-white/10 p-5 sm:p-6">
            <p className="text-lg font-bold text-white/80">Paying by USSD</p>
            <p className="mb-5 text-sm text-white/50">{ussdSteps.length} steps, every time</p>
            <StepList steps={ussdSteps} />
          </div>
          <div className="rounded-[1.75rem] bg-white/[0.04] p-5 ring-1 ring-brand-yellow/40 sm:p-6">
            <p className="text-lg font-bold text-brand-yellow">Paying with M-Tap</p>
            <p className="mb-5 text-sm text-white/50">{mtapSteps.length} steps, one tap</p>
            <StepList steps={mtapSteps} isHighlight />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
