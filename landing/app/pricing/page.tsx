import type { Metadata } from "next";
import { Check, Mail, Phone } from "lucide-react";
import Link from "next/link";

import { Accordion } from "@/components/marketing/accordion";
import { buttons } from "@/components/marketing/buttons";
import { PageShell } from "@/components/legal/page-shell";
import { company, legalDates, prices } from "@/lib/company";
import { appLinks } from "@/lib/app-links";
import { contactMailto } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Pricing for shops — M-Tap",
  description: `Rent an M-Tap pod for GH₵ ${prices.rentMonthly} a month and pay ${prices.rentFeePercent}% per tap, or pay as you go at ${prices.payAsYouGoFeePercent}% per tap with nothing to pay each month.`,
};

const included = [
  "The M-Tap pod for your counter",
  "Merchant dashboard: live payments, reports and CSV export",
  "Accounts for your managers and cashiers",
  "Money paid straight to your bank or MoMo account",
  "Support by phone",
];

const plans = [
  {
    name: "Rent",
    price: `GH₵ ${prices.rentMonthly}`,
    period: "a month",
    fee: `${prices.rentFeePercent}% per tap`,
    blurb: "For busy counters. The lowest cost per payment.",
    points: ["Pod included while you rent", "Stop any month by returning the pod"],
    isFeatured: true,
  },
  {
    name: "Pay as you go",
    price: "GH₵ 0",
    period: "a month",
    fee: `${prices.payAsYouGoFeePercent}% per tap`,
    blurb: "For small or new shops. Nothing to pay until customers pay you.",
    points: [`GH₵ ${prices.podDeposit} pod deposit, paid back when you return it`, "Move to Rent whenever you like"],
    isFeatured: false,
  },
];

const questions = [
  {
    q: "What is the processing fee?",
    a: "Mobile money payments go through our payment partner, Paystack, which charges its own fee of about 2% per payment. It is taken from each payment alongside the M-Tap fee, and your dashboard shows both.",
  },
  {
    q: "When do I get my money?",
    a: "Each payment is split the moment it succeeds: your share is sent to the bank or MoMo account you set up, and M-Tap never holds it.",
  },
  {
    q: "Can I buy the pod instead?",
    a: `Yes. The pod costs GH₵ ${prices.podPurchase} to buy outright. You then pay the Pay as you go rate per tap with no monthly fee, or call us about a lower rate for high volumes.`,
  },
  {
    q: "What do my customers pay?",
    a: `Nothing extra at your counter. Customers buy an M-Tap card for GH₵ ${prices.card} and link it to their MoMo number with a one-off GH₵ ${prices.linkingFee.toFixed(2)} charge.`,
  },
];

export default function PricingPage() {
  return (
    <PageShell>
      <section className="mx-auto max-w-[1200px] px-5 pt-14 sm:px-8 sm:pt-20">
        <h1 className="max-w-[760px] text-[clamp(2.5rem,5.5vw,4.25rem)] leading-[1.02] font-extrabold tracking-tight">
          Simple pricing for shops.
        </h1>
        <p className="mt-5 max-w-[520px] text-lg leading-8 text-neutral-600">
          Two plans. No setup fee, no contract.
        </p>
      </section>

      <section aria-label="Plans" className="mx-auto mt-14 grid max-w-[1200px] gap-6 px-5 sm:px-8 md:grid-cols-2">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`flex flex-col rounded-[1.75rem] p-8 sm:p-10 ${plan.isFeatured ? "bg-black text-white" : "border border-neutral-200 bg-white"}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-extrabold tracking-tight">{plan.name}</h2>
              {plan.isFeatured && <span className="rounded-full bg-brand-yellow px-3 py-1 text-xs font-semibold text-black">Best for busy shops</span>}
            </div>
            <p className="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span
                className={`font-heading text-5xl font-extrabold tracking-tight whitespace-nowrap tabular-nums sm:text-6xl ${plan.isFeatured ? "text-brand-yellow" : "text-black"}`}
              >
                {plan.price}
              </span>
              <span className={plan.isFeatured ? "text-white/60" : "text-neutral-500"}>{plan.period}</span>
            </p>
            <p
              className={`mt-4 w-fit rounded-full px-3.5 py-1.5 text-sm font-semibold ${plan.isFeatured ? "bg-white/10 text-white" : "bg-surface-soft text-black"}`}
            >
              + {plan.fee}
            </p>
            <p className={`mt-5 text-base leading-7 ${plan.isFeatured ? "text-white/70" : "text-neutral-600"}`}>{plan.blurb}</p>
            <ul className="mt-6 flex flex-col gap-3">
              {plan.points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm">
                  <Check className={`mt-0.5 size-4 shrink-0 ${plan.isFeatured ? "text-brand-yellow" : "text-black"}`} aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <a href={appLinks.merchantRegister} className={`${plan.isFeatured ? buttons.primary : buttons.dark} w-full sm:w-auto`}>
                Register your shop
              </a>
            </div>
          </div>
        ))}
      </section>

      <section className="mx-auto mt-6 max-w-[1200px] px-5 sm:px-8">
        <p className="rounded-[1.25rem] bg-brand-sky px-6 py-5 text-base text-black">
          Prefer to own it? Buy the pod outright for <strong>GH₵ {prices.podPurchase}</strong>.
        </p>
      </section>

      <section className="mx-auto mt-20 grid max-w-[1200px] gap-12 px-5 sm:px-8 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Every plan includes</h2>
          <ul className="mt-6 flex flex-col gap-4">
            {included.map((item) => (
              <li key={item} className="flex items-start gap-3 text-base text-neutral-700">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-yellow">
                  <Check className="size-3.5 text-black" aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Cards for your customers</h2>
          <dl className="mt-6 divide-y divide-neutral-100 border-y border-neutral-100">
            {[
              ["M-Tap card", `GH₵ ${prices.card}`],
              ["Cards in bulk, for partners", `GH₵ ${prices.cardBulk} each`],
              ["Linking a card to MoMo, once", `GH₵ ${prices.linkingFee.toFixed(2)}`],
            ].map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-6 py-4">
                <dt className="min-w-0 text-base text-neutral-700">{label}</dt>
                <dd className="shrink-0 text-right text-base font-semibold whitespace-nowrap text-black tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-neutral-600">
            Buying cards for a school, church, union or company?{" "}
            <a href={contactMailto("bulk")} className="font-medium text-black underline underline-offset-4">
              Email us
            </a>
            .
          </p>
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-[1200px] px-5 sm:px-8">
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Questions</h2>
        <div className="mt-8 max-w-[820px]">
          <Accordion items={questions.map((item) => ({ question: item.q, answer: item.a }))} />
        </div>
      </section>

      <section className="mx-auto mt-20 mb-24 max-w-[1200px] px-5 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[1.75rem] bg-brand-yellow p-8 sm:p-10 xl:flex-row xl:items-center">
          <div>
            <h2 className="text-2xl font-semibold text-black sm:text-3xl">Want a pod at your counter?</h2>
            <p className="mt-2 text-base text-black/70">
              Register your shop online in two minutes, or call or email us and we’ll set you up. Write to{" "}
              <span className="font-medium [overflow-wrap:anywhere] text-black">{company.email}</span>.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 *:whitespace-nowrap sm:flex-row sm:flex-wrap">
            <a
              href={appLinks.merchantRegister}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-black px-6 text-sm font-semibold text-white focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Register your shop
            </a>
            <a
              href={company.phoneHref}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-black/20 px-6 text-sm font-semibold text-black hover:border-black"
            >
              <Phone className="size-4" aria-hidden="true" />
              Call {company.phoneDisplay}
            </a>
            <a
              href={contactMailto("pod")}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-black/20 px-6 text-sm font-semibold text-black hover:border-black"
            >
              <Mail className="size-4" aria-hidden="true" />
              Email us
            </a>
          </div>
        </div>
        <p className="mt-6 text-xs text-neutral-500">
          Prices in Ghana cedis, last updated {legalDates.pricing}. Use of M-Tap is covered by our{" "}
          <Link href="/terms" className="underline hover:text-black">terms of use</Link>.
        </p>
      </section>
    </PageShell>
  );
}
