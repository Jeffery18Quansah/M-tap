import { Mail, Phone } from "lucide-react";

import { Reveal } from "./marketing-motion";
import { company } from "@/lib/company";
import { contactMailto } from "@/lib/contact";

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
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-4xl">
            Quick answers.
          </h2>
          <p className="mt-3 max-w-sm text-neutral-600">
            The things people ask before their first tap. Anything else, a real person answers.
          </p>

          {/* Who to reach when the answer isn't here. */}
          <div className="relative mt-8 hidden overflow-hidden rounded-[1.75rem] bg-brand-yellow p-6 lg:block">
            <p className="font-heading text-xl font-extrabold text-black">Still stuck?</p>
            <p className="mt-1 text-sm text-black/70">Call or email us. For a card problem, have the card ID from the packaging ready.</p>
            <div className="mt-5 flex flex-col gap-2">
              <a
                href={company.phoneHref}
                className="flex items-center gap-3 rounded-2xl bg-black px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
              >
                <Phone className="size-4 text-brand-yellow" aria-hidden="true" />
                {company.phoneDisplay}
              </a>
              <a
                href={contactMailto("general")}
                className="flex items-center gap-3 rounded-2xl bg-white/70 px-4 py-3 text-sm font-medium text-black transition-colors hover:bg-white"
              >
                <Mail className="size-4" aria-hidden="true" />
                <span className="truncate">{company.email}</span>
              </a>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <Accordion items={questions} />
        </Reveal>
      </div>
    </section>
  );
}
