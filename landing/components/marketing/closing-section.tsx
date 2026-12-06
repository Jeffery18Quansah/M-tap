import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { appLinks } from "@/lib/app-links";

// The last push: the same two buttons as the top of the page.
export function ClosingSection() {
  return (
    <section className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="mx-auto flex max-w-[1320px] flex-col items-start gap-10 rounded-[2rem] bg-brand-yellow px-6 py-14 sm:rounded-[2.75rem] sm:px-12 sm:py-20 lg:flex-row lg:items-end lg:justify-between lg:px-16">
        <h2 className="max-w-[640px] text-5xl leading-[0.92] font-bold tracking-[-0.04em] text-black sm:text-7xl">
          Your first tap is two minutes away.
        </h2>
        <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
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
      </div>
    </section>
  );
}
