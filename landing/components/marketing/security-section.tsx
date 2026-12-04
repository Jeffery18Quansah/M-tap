import { KeyRound, Snowflake, Wallet } from "lucide-react";

import { SecurityScene } from "@/components/illustrations/scenes";

import { Reveal } from "./marketing-motion";

const points = [
  {
    icon: KeyRound,
    title: "Your PIN stays with you",
    body: "You type your MoMo PIN on your own phone, in your network's own prompt. M-Tap and the merchant never see it.",
  },
  {
    icon: Wallet,
    title: "No money on the card",
    body: "Your card or sticker only carries an ID that points to your number. Your money stays in your mobile money account.",
  },
  {
    icon: Snowflake,
    title: "Frozen if something looks wrong",
    body: "If three payment prompts go unanswered, the card freezes itself. Lost it? Freeze or remove it in the Wallet.",
  },
];

export function SecuritySection() {
  return (
    <section id="security" className="scroll-mt-20 bg-[#FAFAF8] py-20 sm:py-28">
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
        <Reveal className="order-2 lg:order-1">
          <div className="overflow-hidden rounded-[2rem] bg-[#FFF6D6]">
            <SecurityScene className="h-auto w-full" />
          </div>
        </Reveal>

        <div className="order-1 lg:order-2">
          <Reveal>
            <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.01em] text-black sm:text-5xl">
              Nothing moves until you say so.
            </h2>
          </Reveal>
          <div className="mt-10 flex flex-col gap-7">
            {points.map((point, index) => (
              <Reveal key={point.title} delay={0.1 + index * 0.1}>
                <div className="flex gap-5">
                  <span className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-full bg-[#FFF6D6] text-black">
                    <point.icon className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-xl font-bold text-black">{point.title}</h3>
                    <p className="mt-1.5 text-base leading-7 text-neutral-600">{point.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
