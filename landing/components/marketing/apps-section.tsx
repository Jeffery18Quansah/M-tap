"use client";

import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import type { ComponentType } from "react";

import { MerchantScene, WalletScene } from "@/components/illustrations/scenes";
import { appLinks } from "@/lib/app-links";

import { Reveal, easeOut } from "./marketing-motion";

interface AppCard {
  eyebrow: string;
  title: string;
  body: string;
  features: string[];
  cta: string;
  href: string;
  background: string;
  Scene: ComponentType<{ className?: string }>;
}

const apps: AppCard[] = [
  {
    eyebrow: "For customers",
    title: "M-Tap Wallet",
    body: "Everything about your tags and payments, on your phone.",
    features: ["See every tap and what it cost", "Freeze a lost sticker straight away", "Add another sticker or card"],
    cta: "Open M-Tap Wallet",
    href: appLinks.wallet,
    background: "bg-[#FFF6D6]",
    Scene: WalletScene,
  },
  {
    eyebrow: "For merchants",
    title: "Merchant dashboard",
    body: "Your counter, live, from any browser or tablet.",
    features: ["Watch payments land as they happen", "Manage your counter pods", "Download end-of-day reports"],
    cta: "Merchant sign in",
    href: appLinks.merchant,
    background: "bg-[#E7F8F2]",
    Scene: MerchantScene,
  },
];

export function AppsSection() {
  return (
    <section aria-labelledby="apps-title" className="py-20 sm:py-28">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[560px]">
            <h2 id="apps-title" className="text-4xl leading-[1.05] font-semibold tracking-[-0.01em] text-black sm:text-5xl">
              Built for both sides of the counter.
            </h2>
          </div>
          <p className="max-w-[380px] text-base leading-7 text-neutral-600">
            Customers and merchants each get their own app. Pick yours to sign in.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {apps.map((app, index) => (
            <Reveal key={app.title} delay={index * 0.12} className="h-full">
              <motion.a
                href={app.href}
                whileHover="hover"
                className={`group flex h-full flex-col overflow-hidden rounded-[2rem] ${app.background} focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-4 focus-visible:outline-none`}
              >
                <motion.div variants={{ hover: { scale: 1.03, y: -4 } }} transition={{ duration: 0.5, ease: easeOut }}>
                  <app.Scene className="h-auto w-full" />
                </motion.div>
                <div className="flex flex-1 flex-col px-6 pb-7 sm:px-8 sm:pb-9">
                  <p className="text-sm font-semibold text-neutral-600">{app.eyebrow}</p>
                  <h3 className="mt-1 text-3xl font-bold tracking-tight text-black">{app.title}</h3>
                  <p className="mt-2 text-base leading-7 text-neutral-700">{app.body}</p>
                  <ul className="mt-5 divide-y divide-black/10 border-y border-black/10">
                    {app.features.map((feature) => (
                      <li key={feature} className="py-3 text-sm text-neutral-800">
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <span className="mt-8 inline-flex items-center gap-2 self-start rounded-full bg-black px-6 py-3.5 text-sm font-semibold text-white">
                    {app.cta}
                    <motion.span variants={{ hover: { x: 3, y: -3 } }} transition={{ duration: 0.3 }}>
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </motion.span>
                  </span>
                </div>
              </motion.a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
