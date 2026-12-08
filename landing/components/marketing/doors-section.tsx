import { ArrowRight, Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { MerchantScene } from "@/components/illustrations/scenes";
import { appLinks } from "@/lib/app-links";
import { prices } from "@/lib/company";
import { contactMailto } from "@/lib/contact";

import { buttons } from "./buttons";

// Secondary links that still read as links: underlined, with an icon.
const textLink =
  "group inline-flex items-center gap-1.5 text-[15px] font-semibold text-black underline decoration-brand-yellow decoration-2 underline-offset-[6px] transition-colors hover:decoration-black focus-visible:rounded-sm focus-visible:ring-3 focus-visible:ring-black/40 focus-visible:outline-none";

// One door for customers, one for shops, each with one button.
export function DoorsSection() {
  return (
    <section id="for-business" className="mx-auto grid max-w-[1200px] scroll-mt-24 gap-4 px-5 pb-16 sm:px-8 sm:pb-24 lg:grid-cols-2">
      {/* Laid out like the wallet's yellow spending banner. */}
      <div className="relative min-h-72 overflow-hidden rounded-[1.75rem] bg-brand-yellow p-6 pb-40 sm:p-8">
        <div className="relative z-10 sm:max-w-[60%]">
          <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-4xl">Got a card?</h2>
          <p className="mt-2 text-black/70">Link it to your MoMo in two minutes.</p>
          <Link href={appLinks.activate} className={`${buttons.dark} mt-6`}>
            Activate your card
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
        <Image
          src="/illustrations/wallet/add-card.svg"
          alt=""
          width={320}
          height={240}
          className="pointer-events-none absolute -right-4 -bottom-4 w-48 sm:w-64"
        />
      </div>

      <div className="relative min-h-72 overflow-hidden rounded-[1.75rem] border border-border-default bg-white p-6 pb-44 sm:p-8">
        <div className="relative z-10 sm:max-w-[60%]">
          <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-4xl">Run a shop?</h2>
          <p className="mt-2 text-neutral-600">From GH₵ 0 a month and {prices.payAsYouGoFeePercent}% per tap.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <a href={appLinks.merchantRegister} className={buttons.primary}>
              Register your shop
            </a>
            <Link href="/pricing" className={textLink}>
              See pricing
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
            <a href={contactMailto("pod")} className={textLink}>
              <Mail className="size-4" aria-hidden="true" />
              Email us for a pod
            </a>
          </div>
        </div>
        <MerchantScene className="pointer-events-none absolute -right-8 -bottom-6 w-64 sm:w-80" />
      </div>
    </section>
  );
}
