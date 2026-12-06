import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

import { appLinks } from "@/lib/app-links";

import { Reveal } from "./marketing-motion";

// The wallet's own tiles: what you can do from your phone to stay safe.
const tiles = [
  { title: "Freeze a lost card", body: "In one tap, from the Wallet.", art: "/illustrations/wallet/freeze.svg", tone: "bg-state-info-soft" },
  { title: "Set a daily limit", body: "Spend only what you plan to.", art: "/illustrations/wallet/spend.svg", tone: "bg-brand-sky" },
  { title: "Your PIN, your phone", body: "No money sits on the card.", art: "/illustrations/wallet/pay.svg", tone: "bg-state-success-soft" },
];

export function SecuritySection() {
  return (
    <section id="security" className="mx-auto max-w-[1200px] scroll-mt-24 px-5 pb-16 sm:px-8 sm:pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-4xl">You stay in control</h2>
        <a href={appLinks.wallet} className="inline-flex items-center gap-1 text-[15px] font-medium text-neutral-700 hover:text-black">
          Open the Wallet
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </div>
      <ul className="mt-8 grid gap-4 md:grid-cols-3">
        {tiles.map((tile, index) => (
          <li key={tile.title}>
            <Reveal delay={index * 0.08} distance={16} className={`relative h-48 overflow-hidden rounded-[1.75rem] p-5 ${tile.tone}`}>
              <h3 className="relative z-10 text-xl font-bold tracking-tight text-black">{tile.title}</h3>
              <p className="relative z-10 mt-1 max-w-[55%] text-sm text-neutral-700">{tile.body}</p>
              <Image src={tile.art} alt="" width={320} height={240} className="pointer-events-none absolute -right-3 -bottom-2 w-44" />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
