"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import Image from "next/image";

import Logo from "./logo";

interface FlowShellInterface {
  // Shown on the dark panel (desktop only).
  illustration: string;
  title: ReactNode;
  description: string;
  children: ReactNode;
  // Where clicking the logo goes.
  logoHref?: string;
}

// Layout for full-screen, single-task flows (sign in, add a card, pay).
// Desktop: flat, edge-to-edge split. Dark illustrated half on the left, pinned to the screen so long
// flows (like registration) scroll past it; the flow on the right.
// Phone: just the flow. The panel is dark because the logo's yellow "M" vanishes on yellow.
export default function FlowShell({ illustration, title, description, children, logoHref = "/" }: FlowShellInterface) {
  return (
    <div className="grid min-h-dvh flex-1 lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden flex-col overflow-hidden bg-[#151515] p-12 text-white dark:bg-black lg:sticky lg:top-0 lg:flex lg:h-dvh lg:self-start xl:p-16">
        <Logo onDark href={logoHref} className="h-11" />

        <div className="mt-12 max-w-md xl:mt-16">
          <h2 className="text-4xl leading-tight font-extrabold tracking-tight">{title}</h2>
          <p className="mt-3 text-lg text-white/65">{description}</p>
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center pt-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
            transition={{
              opacity: { duration: 0.5 },
              scale: { duration: 0.5 },
              y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
            }}
            className="w-full max-w-md"
          >
            <Image src={illustration} alt="" width={480} height={360} priority className="h-auto w-full" />
          </motion.div>
        </div>

      </aside>

      <main className="flex flex-col px-5 pt-8 pb-8 sm:px-10 lg:px-16 lg:py-12">
        {children}
      </main>
    </div>
  );
}
