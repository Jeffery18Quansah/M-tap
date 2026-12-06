import type { ReactNode } from "react";

import { PageShell } from "./page-shell";

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

interface LegalDocumentInterface {
  eyebrow: string;
  title: string;
  updated: string;
  intro: ReactNode;
  sections: LegalSection[];
}

// A long legal page: title, a list of sections to jump to, then the sections.
export function LegalDocument({ eyebrow, title, updated, intro, sections }: LegalDocumentInterface) {
  return (
    <PageShell>
      <div className="mx-auto max-w-[1200px] px-5 pt-14 pb-24 sm:px-8 sm:pt-20">
        <p className="border-l-4 border-brand-yellow pl-3 text-xs font-semibold tracking-[0.18em] text-black uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-5 text-4xl leading-[1.05] font-semibold tracking-[-0.01em] sm:text-5xl">{title}</h1>
        <p className="mt-4 text-sm text-neutral-500">Last updated {updated}</p>
        <div className="mt-8 max-w-[720px] text-base leading-7 text-neutral-700">{intro}</div>

        <div className="mt-14 grid gap-12 lg:grid-cols-[240px_1fr] lg:gap-16">
          <nav aria-label="On this page" className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-sm font-semibold text-black">On this page</p>
            <ol className="mt-4 flex flex-col gap-2.5">
              {sections.map((section, index) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="flex gap-2 text-sm text-neutral-600 transition-colors hover:text-black"
                  >
                    <span className="w-5 shrink-0 tabular-nums text-neutral-400">{index + 1}</span>
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="flex max-w-[720px] flex-col gap-12">
            {sections.map((section, index) => (
              <section key={section.id} id={section.id} className="scroll-mt-24">
                <h2 className="flex items-baseline gap-3 text-2xl font-semibold tracking-[-0.01em]">
                  <span className="text-base font-bold text-[#8A6800] dark:text-brand-yellow tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                  {section.title}
                </h2>
                <div className="legal-body mt-4 flex flex-col gap-4 text-base leading-7 text-neutral-700">{section.body}</div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </PageShell>
  );
}

// A plain bulleted list for legal text.
export function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex flex-col gap-2 pl-5 [&>li]:list-disc [&>li]:marker:text-brand-yellow">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}
