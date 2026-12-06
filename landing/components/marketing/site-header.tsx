"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";
import { useState } from "react";
import Link from "next/link";

import { ThemeToggle } from "@/components/brand/theme-toggle";
import { MtapLogo } from "@/components/brand/mtap-logo";
import { appLinks } from "@/lib/app-links";

import { easeOut } from "./marketing-motion";

// Home page sections start with "/" so they also work from the pricing and legal pages.
const sectionLinks = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#security", label: "Security" },
  { href: "/#for-business", label: "For shops" },
  { href: "/pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  // state
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);

  // hooks
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (value) => setHasScrolled(value > 8));

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-white/85 backdrop-blur-md transition-colors duration-300 ${
        hasScrolled || isMenuOpen ? "border-neutral-100" : "border-transparent"
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between gap-6 px-5 sm:px-8">
        <MtapLogo height={34} />

        <nav aria-label="Main navigation" className="hidden items-center gap-8 lg:flex">
          {sectionLinks.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm font-medium text-neutral-700 transition-colors hover:text-black">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          <a
            href={appLinks.merchant}
            className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-neutral-700 transition-colors hover:text-black focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none"
          >
            Merchant sign in
          </a>
          <a
            href={appLinks.wallet}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-neutral-200 px-4 text-sm font-semibold text-black transition-colors hover:border-black focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none"
          >
            Open Wallet
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
          <Link
            href={appLinks.activate}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-yellow px-5 text-sm font-semibold text-black transition-colors hover:bg-brand-yellow-hover focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            Activate your card
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            className="flex size-11 items-center justify-center rounded-full border border-neutral-200 text-black focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none"
          >
            {isMenuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile navigation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: easeOut }}
            className="overflow-hidden border-t border-neutral-100 bg-white lg:hidden"
          >
            <div className="flex flex-col gap-1 px-5 pt-3 pb-6 sm:px-8">
              {sectionLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="rounded-xl px-2 py-3 text-base font-medium text-neutral-700 hover:bg-neutral-50 hover:text-black"
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-3 grid gap-2 border-t border-neutral-100 pt-4">
                <Link
                  href={appLinks.activate}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand-yellow text-sm font-semibold text-black"
                >
                  Activate your card
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <a
                  href={appLinks.wallet}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-neutral-200 text-sm font-semibold text-black"
                >
                  Open M-Tap Wallet
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
                <a
                  href={appLinks.merchant}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full text-sm font-semibold text-neutral-700"
                >
                  Merchant sign in
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
