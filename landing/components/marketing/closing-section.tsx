import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { appLinks } from "@/lib/app-links";

import { buttons } from "./buttons";

// The last push, in the wallet's yellow banner.
export function ClosingSection() {
  return (
    <section className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-8 sm:pb-24">
      <div className="relative overflow-hidden rounded-[1.75rem] bg-brand-yellow p-6 sm:p-10">
        <div className="relative z-10 max-w-md sm:max-w-[58%]">
          <h2 className="text-3xl leading-tight font-extrabold tracking-tight text-black sm:text-5xl">Start paying with a tap today</h2>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href={appLinks.activate} className={buttons.dark}>
              Activate your card
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
            <a href={appLinks.merchantRegister} className={`${buttons.outline} border-black/15`}>
              Register your shop
            </a>
          </div>
        </div>
        <Image
          src="/illustrations/wallet/card.svg"
          alt=""
          width={320}
          height={240}
          className="pointer-events-none absolute right-2 -bottom-4 hidden w-64 sm:block lg:w-80"
        />
      </div>
    </section>
  );
}
