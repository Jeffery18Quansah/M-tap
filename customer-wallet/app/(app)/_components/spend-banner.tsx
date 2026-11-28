"use client";

import { motion } from "motion/react";
import Image from "next/image";

import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/api-error";
import { formatPesewas } from "@/lib/money";
import { useSpendSummary } from "@/hooks";
import { cn } from "@/lib/utils";

const NEAR_LIMIT_PERCENT = 85;

export default function SpendBanner() {
  // hooks
  const { data, isPending, isError, error, refetch } = useSpendSummary();

  if (isPending) {
    return <Skeleton className="h-52 w-full rounded-[1.75rem]" />;
  }

  if (isError) {
    return (
      <div className="rounded-[1.75rem] border bg-card">
        <ErrorMessage
          description={getErrorMessage(error, "We couldn't load today's spending.")}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  // variables
  const spent = data.spent_today_pesewas;
  const limit = data.daily_limit_pesewas;
  const remaining = Math.max(0, limit - spent);
  const percent = limit > 0 ? Math.min(100, Math.round((spent * 100) / limit)) : 0;
  const isNearLimit = percent >= NEAR_LIMIT_PERCENT;

  return (
    <section
      aria-label="Spending today"
      className="relative overflow-hidden rounded-[1.75rem] bg-primary p-6 text-primary-foreground sm:p-8"
    >
      <div className="relative z-10 max-w-md sm:max-w-[60%]">
        <p className="font-medium text-black/65">Spent today</p>
        <p className="mt-1 font-heading text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl">
          {formatPesewas(spent)}
        </p>

        <div
          role="progressbar"
          aria-label="Daily limit used"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="mt-6 h-2.5 overflow-hidden rounded-full bg-black/10"
        >
          <motion.div
            className={cn("h-full rounded-full", isNearLimit ? "bg-destructive" : "bg-black")}
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>

        <p className="mt-3 text-sm text-black/70">
          {isNearLimit ? "You're close to your daily limit. " : ""}
          <span className="font-semibold text-black tabular-nums">{formatPesewas(remaining)}</span> left of{" "}
          <span className="tabular-nums">{formatPesewas(limit)}</span>
        </p>
      </div>

      <Image
        src="/illustrations/wallet/spend.svg"
        alt=""
        width={320}
        height={240}
        loading="eager"
        className="pointer-events-none absolute right-2 -bottom-4 hidden w-60 sm:block lg:w-72"
      />
    </section>
  );
}
