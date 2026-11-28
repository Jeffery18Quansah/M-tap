"use client";

import { ArrowRightIcon } from "@phosphor-icons/react";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

import LimitDialog from "@/components/limit-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { formatPesewas } from "@/lib/money";
import { useSpendSummary } from "@/hooks";
import { routes } from "@/routes";

// The soft yellow "controls" panel: right column on wide screens, below the content otherwise.
export default function HomeAside() {
  // state
  const [isEditingLimit, setIsEditingLimit] = useState(false);

  // hooks
  const spend = useSpendSummary();

  return (
    <aside aria-label="Controls" className="flex flex-col gap-4 rounded-[1.75rem] bg-accent p-4 sm:p-5">
      <h2 className="px-1 pt-1 text-xl font-bold tracking-tight text-accent-foreground">Controls</h2>

      <div className="rounded-3xl bg-card p-5">
        <p className="text-sm text-muted-foreground">Daily limit</p>
        {spend.data ? (
          <p className="mt-1 font-heading text-2xl font-extrabold tracking-tight tabular-nums">
            {formatPesewas(spend.data.daily_limit_pesewas)}
          </p>
        ) : (
          <Skeleton className="mt-2 h-8 w-32" />
        )}
        <p className="mt-2 text-sm text-muted-foreground">Taps that would go over this in a day are declined.</p>
        <Button
          variant="outline"
          className="mt-4 w-full rounded-full"
          onClick={() => setIsEditingLimit(true)}
          disabled={!spend.data}
        >
          Change limit
        </Button>
      </div>

      <div className="overflow-hidden rounded-3xl bg-card">
        <div className="bg-info-soft px-8 pt-3">
          <Image src="/illustrations/wallet/freeze.svg" alt="" width={320} height={240} className="h-auto w-full" />
        </div>
        <div className="p-5">
          <p className="font-heading font-bold">Lost a card?</p>
          <p className="mt-1 text-sm text-muted-foreground">Freeze it in seconds so no one else can pay with it.</p>
          <Link
            href={routes.cards}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
          >
            Go to cards
            <ArrowRightIcon size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl bg-card">
        <div className="bg-muted/60 px-8 pt-3">
          <Image src="/illustrations/wallet/add-card.svg" alt="" width={320} height={240} className="h-auto w-full" />
        </div>
        <div className="p-5">
          <p className="font-heading font-bold">Add a card or sticker</p>
          <p className="mt-1 text-sm text-muted-foreground">Scan the QR code, tap it to your phone or type the code.</p>
          <Button asChild className="mt-4 w-full rounded-full">
            <Link href={routes.activate}>Add a card</Link>
          </Button>
        </div>
      </div>

      {spend.data && (
        <LimitDialog
          open={isEditingLimit}
          onOpenChange={setIsEditingLimit}
          currentLimit={spend.data.daily_limit_pesewas}
        />
      )}
    </aside>
  );
}
