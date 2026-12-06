"use client";

import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { useState } from "react";

import { Reveal, easeOut } from "./marketing-motion";

const questions = [
  { question: "Do I need a smartphone?", answer: "No. Any phone that gets MoMo prompts works." },
  { question: "Is money stored on the card?", answer: "No. It only points to your MoMo number. Nothing moves without your PIN." },
  { question: "What if I lose my card?", answer: "Freeze it in the Wallet. Nobody can pay with it anyway, because every payment needs your PIN." },
  { question: "Why does linking cost GH₵ 1.00?", answer: "Paying from your number proves it's yours. It's charged once per card." },
  { question: "How do I get M-Tap for my shop?", answer: "Register your shop online or call 054 600 7121. We set you up with a counter pod." },
];

export function FaqSection() {
  // state
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className="scroll-mt-24 pb-16 sm:pb-24">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal>
          <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-4xl">
            Quick answers.
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <ul className="divide-y divide-border-subtle overflow-hidden rounded-[1.75rem] border border-border-default bg-white px-5 sm:px-6">
            {questions.map((item, index) => {
              const isOpen = openIndex === index;
              const panelId = `faq-panel-${index}`;

              return (
                <li key={item.question}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="flex w-full items-center justify-between gap-6 py-5 text-left text-base font-semibold text-black focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none sm:text-xl"
                    >
                      {item.question}
                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.3, ease: easeOut }}
                        className={`flex size-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                          isOpen ? "bg-brand-yellow" : "bg-surface-soft"
                        }`}
                      >
                        <Plus className="size-4" aria-hidden="true" />
                      </motion.span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: easeOut }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[600px] pb-5 text-[15px] leading-7 text-neutral-600">{item.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
