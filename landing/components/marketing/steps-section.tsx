import { prices } from "@/lib/company";

import { Reveal } from "./marketing-motion";

// A real sequence, so it's numbered. One line each.
const steps = [
  { title: "Get a card", body: `GH₵ ${prices.card} at any M-Tap shop. A phone sticker works too.` },
  { title: "Link your MoMo", body: `Enter your number and approve GH₵ ${prices.linkingFee.toFixed(2)}, once.` },
  { title: "Tap and approve", body: "Tap at the counter, then enter your PIN on your phone." },
];

export function StepsSection() {
  return (
    <section id="how-it-works" className="mx-auto max-w-[1320px] scroll-mt-24 px-5 py-20 sm:px-10 sm:py-28 lg:px-16">
      <h2 className="max-w-[640px] text-4xl leading-[1] font-bold tracking-[-0.03em] text-black sm:text-6xl">
        Set up once. Then just tap.
      </h2>
      <ol className="mt-12 grid gap-10 sm:mt-16 md:grid-cols-3 md:gap-8">
        {steps.map((step, index) => (
          <li key={step.title}>
            <Reveal delay={index * 0.08} distance={16}>
              <span className="flex size-12 items-center justify-center rounded-full bg-brand-yellow text-lg font-bold text-black">
                {index + 1}
              </span>
              <h3 className="mt-5 text-2xl font-semibold tracking-tight text-black">{step.title}</h3>
              <p className="mt-2 max-w-[300px] text-base leading-7 text-neutral-600">{step.body}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
