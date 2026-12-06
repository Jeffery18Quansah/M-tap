"use client";

import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { useId, useState } from "react";

import { easeOut } from "./marketing-motion";

export interface AccordionItem {
  question: string;
  answer: string;
}

// Questions that open one at a time. Used by the home page FAQ and the pricing page.
export function Accordion({ items }: { items: AccordionItem[] }) {
  // state
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // hooks
  const id = useId();

  return (
    <ul className="divide-y divide-border-subtle overflow-hidden rounded-[1.75rem] border border-border-default bg-white px-5 sm:px-6">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `${id}-panel-${index}`;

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
  );
}
