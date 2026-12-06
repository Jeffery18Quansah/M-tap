import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { appLinks } from "@/lib/app-links";
import { prices } from "@/lib/company";

// Two doors, one for each kind of visitor, each with one obvious button.
export function PathsSection() {
  return (
    <section id="for-business" className="scroll-mt-24 px-3 sm:px-5">
      <div className="mx-auto grid max-w-[1320px] gap-3 sm:gap-5 lg:grid-cols-2">
        <div className="flex flex-col rounded-[2rem] bg-black p-8 text-white sm:rounded-[2.75rem] sm:p-12">
          <h2 className="text-4xl leading-[1] font-bold tracking-[-0.03em] sm:text-5xl">Have a card?</h2>
          <p className="mt-4 max-w-[360px] text-lg leading-7 text-white/70">Link it to your MoMo number in about two minutes.</p>
          <div className="mt-auto flex flex-col gap-3 pt-10 sm:flex-row sm:items-center">
            <Link
              href={appLinks.activate}
              className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-brand-yellow px-8 text-base font-semibold text-black transition-colors hover:bg-brand-yellow-hover focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-none"
            >
              Activate your card
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <a
              href={appLinks.wallet}
              className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full px-5 text-base font-semibold text-white/80 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              Open the Wallet
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="flex flex-col rounded-[2rem] border-2 border-black p-8 sm:rounded-[2.75rem] sm:p-12">
          <h2 className="text-4xl leading-[1] font-bold tracking-[-0.03em] text-black sm:text-5xl">Run a shop?</h2>
          <p className="mt-4 max-w-[380px] text-lg leading-7 text-neutral-600">
            Take payments with a tap. Your money goes straight to your bank or MoMo.
          </p>
          <p className="mt-6 text-base font-semibold text-black">
            From GH₵ 0 a month and {prices.payAsYouGoFeePercent}% per tap.
          </p>
          <div className="mt-auto flex flex-col gap-3 pt-10 sm:flex-row sm:items-center">
            <a
              href={appLinks.merchantRegister}
              className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-black px-8 text-base font-semibold text-white transition-colors hover:bg-neutral-800 focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Register your shop
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </a>
            <Link
              href="/pricing"
              className="inline-flex min-h-12 items-center justify-center rounded-full px-5 text-base font-semibold text-neutral-700 transition-colors hover:text-black focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none"
            >
              See pricing
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
