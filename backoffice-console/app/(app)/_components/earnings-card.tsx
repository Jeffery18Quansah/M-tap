"use client";

import type { OverviewModel } from "@/models/overview";
import { formatCedis, formatNumber } from "@/lib/format";

interface EarningsCardInterface {
  overview: OverviewModel;
  phrase: string;
}

// What M-Tap kept in the range, split into its two sources, plus the card stock behind linking.
export default function EarningsCard({ overview, phrase }: EarningsCardInterface) {
  // variables
  const { money, cards } = overview;
  const earned = money.fees_pesewas + money.linking_fees_pesewas;
  const feeShare = earned > 0 ? (money.fees_pesewas / earned) * 100 : 0;
  const parts = [
    { label: "Payment fees", value: money.fees_pesewas, className: "bg-chart-1" },
    { label: `Linking charges (${formatNumber(cards.linked_in_range)} × GH₵ 1)`, value: money.linking_fees_pesewas, className: "bg-chart-3" },
  ];

  return (
    <section aria-labelledby="earnings-title" className="flex flex-col gap-5 rounded-[1.75rem] border bg-card p-5 sm:p-6">
      <div>
        <h2 id="earnings-title" className="text-xl font-bold tracking-tight">
          M-Tap earned
        </h2>
        <p className="text-sm text-muted-foreground">{phrase[0].toUpperCase() + phrase.slice(1)}, before Paystack&apos;s own fees.</p>
      </div>

      <p className="font-heading text-4xl font-extrabold tracking-tight tabular-nums">{formatCedis(earned)}</p>

      {earned > 0 && (
        <div className="flex h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div className="h-full bg-chart-1" style={{ width: `${feeShare}%` }} />
          <div className="h-full flex-1 bg-chart-3" />
        </div>
      )}

      <ul className="flex flex-col gap-2.5 text-sm">
        {parts.map((part) => (
          <li key={part.label} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span className={`size-2.5 rounded-full ${part.className}`} aria-hidden="true" />
              {part.label}
            </span>
            <span className="font-semibold tabular-nums">{formatCedis(part.value)}</span>
          </li>
        ))}
      </ul>

      <dl className="mt-auto grid grid-cols-3 gap-3 border-t pt-5 text-sm">
        <div>
          <dt className="text-muted-foreground">Cards linked</dt>
          <dd className="mt-1 font-heading text-xl font-bold tabular-nums">{formatNumber(cards.linked)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">In stock</dt>
          <dd className="mt-1 font-heading text-xl font-bold tabular-nums">{formatNumber(cards.in_stock)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Frozen</dt>
          <dd className="mt-1 font-heading text-xl font-bold tabular-nums">{formatNumber(cards.frozen)}</dd>
        </div>
      </dl>
    </section>
  );
}
