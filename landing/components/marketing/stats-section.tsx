import { Reveal } from "./marketing-motion";

// Numbers about M-Tap itself, so each one can be shown, not just claimed:
// the USSD count is a typical *170# merchant payment, and the 2 seconds is the measured tap-to-prompt time.
const stats = [
  { value: "1 tap", label: "instead of about 25 key presses to pay by USSD: *170#, menus, merchant number, amount, PIN" },
  { value: "2 seconds", label: "from tap to the MoMo prompt on your phone" },
  { value: "GH₵ 0", label: "stored on the card, so losing it costs you nothing" },
];

export function StatsSection() {
  return (
    <section aria-label="Why M-Tap" className="border-y border-neutral-100 bg-white">
      <div className="mx-auto grid max-w-[1200px] divide-y divide-neutral-100 px-5 sm:px-8 md:grid-cols-3 md:divide-x md:divide-y-0">
        {stats.map((stat, index) => (
          <Reveal key={stat.value} delay={index * 0.1} className="py-8 md:px-8 md:py-12 md:first:pl-0 md:last:pr-0">
            <p className="text-5xl font-semibold tracking-tight text-black sm:text-6xl">{stat.value}</p>
            <p className="mt-3 max-w-[300px] text-sm leading-6 text-neutral-600">{stat.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
