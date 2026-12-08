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
            The things people ask before their first tap. Anything else? Talk to a person.
          </p>

          {/* Who to reach when the answer isn't here: built like the question rows beside it. */}
          <ul className="mt-8 hidden divide-y divide-border-subtle rounded-[1.75rem] border border-border-default bg-white px-5 lg:block sm:px-6">
            {[
              { href: company.phoneHref, Icon: Phone, label: "Call us", value: company.phoneDisplay },
              { href: contactMailto("general"), Icon: Mail, label: "Email us", value: company.email },
            ].map(({ href, Icon, label, value }) => (
              <li key={label}>
                <a
                  href={href}
                  className="group flex items-center justify-between gap-6 py-5 focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="font-semibold text-black">{label}</span>
                    <span className="truncate text-[15px] text-neutral-600">{value}</span>
                  </span>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-soft text-black transition-colors group-hover:bg-brand-yellow">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.1}>
          <Accordion items={questions} />
        </Reveal>
      </div>
    </section>
  );
}
