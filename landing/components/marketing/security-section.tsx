import { Check } from "lucide-react";

const facts = [
  "Your PIN never leaves your phone.",
  "The card holds no money, so losing it costs you nothing.",
  "Freeze a card any time in the Wallet.",
];

// Three plain facts that answer "is this safe?" before anyone has to ask.
export function SecuritySection() {
  return (
    <section id="security" className="mx-auto max-w-[1320px] scroll-mt-24 px-5 py-20 sm:px-10 sm:py-28 lg:px-16">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <h2 className="max-w-[520px] text-4xl leading-[1] font-bold tracking-[-0.03em] text-black sm:text-6xl">
          Lose the card, keep your money.
        </h2>
        <ul className="flex flex-col divide-y divide-neutral-200 border-y border-neutral-200">
          {facts.map((fact) => (
            <li key={fact} className="flex items-center gap-4 py-5 text-lg text-black sm:text-xl">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-mint text-white">
                <Check className="size-4" strokeWidth={3} aria-hidden="true" />
              </span>
              {fact}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
