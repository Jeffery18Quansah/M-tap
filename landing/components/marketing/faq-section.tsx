"use client";

import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { useState } from "react";

import { Reveal, easeOut } from "./marketing-motion";

const questions = [
  {
    question: "Do I need a smartphone?",
    answer:
      "No. The card works with any phone, including basic ones, and so does the sticker. The payment request arrives as a normal mobile money prompt, so you approve it the way you already do.",
  },
  {
    question: "Is my money stored on the card?",
    answer:
      "No. The card (or sticker) only holds an ID that points to your mobile money number. Your money stays in your MoMo account, and nothing moves without your PIN.",
  },
  {
    question: "What happens if I lose my card?",
    answer:
      "Freeze it or remove it in the M-Tap Wallet straight away. Even before you do, nobody can pay with it, because every payment still needs your PIN on your phone.",
  },
  {
    question: "How do I activate my card?",
    answer:
      "Scan the QR code on the packaging, or go to Activate on this site. Choose your mobile money number and network, type the code Paystack texts you, then approve a GH₵ 1.00 linking fee with your PIN.",
  },
  {
    question: "Why does linking cost GH₵ 1.00?",
    answer:
      "Paying a small amount from your number is how we know the number is really yours, and that it can receive MoMo prompts when you tap. It's a one-off fee for each card or sticker and it isn't refunded.",
  },
  {
    question: "I run a shop. How do I start taking M-Tap?",
    answer:
      "Register your shop on the merchant dashboard, or call us. We check your details, set you up with a counter pod, and then you can watch payments arrive and download your daily reports.",
  },
];

export function FaqSection() {
  // state
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-20 bg-[#FAFAF8] py-20 sm:py-28">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <Reveal>
          <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.01em] text-black sm:text-5xl">
            Questions, answered.
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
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
                      className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-bold text-black focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none sm:text-xl"
                    >
                      {item.question}
                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.3, ease: easeOut }}
                        className={`flex size-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                          isOpen ? "bg-brand-yellow" : "bg-white ring-1 ring-neutral-200"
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
                        <p className="max-w-[600px] pb-6 text-base leading-7 text-neutral-600">{item.answer}</p>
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
