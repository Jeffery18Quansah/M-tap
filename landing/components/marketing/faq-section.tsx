import { Reveal } from "./marketing-motion";
import { company } from "@/lib/company";

import { Accordion } from "./accordion";

const questions = [
  { question: "Do I need a smartphone?", answer: "No. Any phone that gets MoMo prompts works." },
  { question: "Is money stored on the card?", answer: "No. It only points to your MoMo number. Nothing moves without your PIN." },
  { question: "What if I lose my card?", answer: "Freeze it in the Wallet. Nobody can pay with it anyway, because every payment needs your PIN." },
  { question: "Why does linking cost GH₵ 1.00?", answer: "Paying from your number proves it's yours. It's charged once per card." },
  {
    question: "How do I get M-Tap for my shop?",
    answer: `Register your shop online, call ${company.phoneDisplay} or email ${company.email}. We set you up with a counter pod.`,
  },
  {
    question: "How do I reach you?",
    answer: `Call ${company.phoneDisplay} or email ${company.email}. For a card problem, include the card ID printed on the packaging.`,
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-24 pb-16 sm:pb-24">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal>
          <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-4xl">
            Quick answers.
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <Accordion items={questions} />
        </Reveal>
      </div>
    </section>
  );
}
