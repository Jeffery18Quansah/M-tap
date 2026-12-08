import { ArrowUpRight, Mail, Phone } from "lucide-react";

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

          {/* Who to reach when the answer isn't here: two rows styled like the questions. */}
          <div className="mt-8 hidden rounded-[1.75rem] border border-border-default bg-white p-2 lg:block">
            {[
              { href: company.phoneHref, Icon: Phone, label: "Call us", value: company.phoneDisplay, tile: "bg-brand-yellow text-black" },
              { href: contactMailto("general"), Icon: Mail, label: "Email us", value: company.email, tile: "bg-black text-brand-yellow" },
            ].map(({ href, Icon, label, value, tile }) => (
              <a
                key={label}
                href={href}
                className="group flex items-center gap-4 rounded-[1.25rem] p-3 transition-colors hover:bg-surface-soft focus-visible:ring-3 focus-visible:ring-black/40 focus-visible:outline-none"
              >
                <span className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${tile}`}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-xs text-neutral-500">{label}</span>
                  <span className="truncate font-medium text-black">{value}</span>
                </span>
                <ArrowUpRight
                  className="size-4 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-black"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <Accordion items={questions} />
        </Reveal>
      </div>
    </section>
  );
}
