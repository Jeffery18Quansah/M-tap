import { StepCardScene, StepLinkScene, StepTapScene } from "@/components/illustrations/scenes";
import { prices } from "@/lib/company";

import { Reveal } from "./marketing-motion";

// Three pastel tiles, like the cards in the wallet, each with its own scene.
const steps = [
  { title: "Get a card", body: `GH₵ ${prices.card} at any M-Tap shop.`, Scene: StepCardScene, tone: "bg-state-success-soft" },
  { title: "Link your MoMo", body: `Approve GH₵ ${prices.linkingFee.toFixed(2)} once.`, Scene: StepLinkScene, tone: "bg-state-info-soft" },
  { title: "Tap and pay", body: "Enter your PIN on your phone.", Scene: StepTapScene, tone: "bg-brand-sky" },
];

export function StepsSection() {
  return (
    <section id="how-it-works" className="mx-auto max-w-[1200px] scroll-mt-24 px-5 pb-16 sm:px-8 sm:pb-24">
      <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-4xl">Ready in three steps</h2>
      <ol className="mt-8 grid gap-4 md:grid-cols-3">
        {steps.map(({ title, body, Scene, tone }, index) => (
          <li key={title} className="h-full">
            <Reveal delay={index * 0.08} distance={16} className={`flex h-full flex-col overflow-hidden rounded-[1.75rem] ${tone}`}>
              <div className="p-6 pb-0">
                <span className="flex size-8 items-center justify-center rounded-full bg-black text-sm font-semibold text-white">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-xl font-bold tracking-tight text-black">{title}</h3>
                <p className="mt-1 text-sm text-neutral-700">{body}</p>
              </div>
              <Scene className="pointer-events-none mt-auto w-full" />
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
