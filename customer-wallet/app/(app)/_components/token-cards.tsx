"use client";

import { CreditCardIcon } from "@phosphor-icons/react";
import Link from "next/link";

import StateMessage from "@/components/state-message";
import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import TokenCard from "@/components/token-card";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { useTokens } from "@/hooks";
import { routes } from "@/routes";

import SectionHeader from "./section-header";

export default function TokenCards() {
  // hooks
  const { data: tokens, isPending, isError, error, refetch } = useTokens();

  return (
    <section>
      <SectionHeader
        title="Your cards"
        action={
          <Link href={routes.cards} className="text-sm font-medium underline-offset-4 hover:underline">
            See all
          </Link>
        }
      />

      {isPending && (
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-48 rounded-[1.75rem]" />
          ))}
        </div>
      )}

      {isError && (
        <div className="rounded-[1.75rem] border bg-card">
          <ErrorMessage
            description={getErrorMessage(error, "We couldn't load your cards.")}
            onRetry={() => refetch()}
          />
        </div>
      )}

      {tokens?.length === 0 && (
        <div className="rounded-[1.75rem] border bg-card">
          <StateMessage
            icon={<CreditCardIcon size={24} aria-hidden="true" />}
            title="No cards yet"
            description="Activate an M-Tap card or sticker to start paying with a tap."
            action={
              <Button asChild className="rounded-full">
                <Link href={routes.activate}>Add a card</Link>
              </Button>
            }
          />
        </div>
      )}

      {tokens && tokens.length > 0 && (
        // Phone: swipe sideways. Larger screens: a three-column grid.
        <ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0">
          {tokens.map((token, index) => (
            <li key={token.tag_uid} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <TokenCard token={token} index={index} href={routes.cardDetail(token.tag_uid)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
