"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { PlusIcon, CreditCardIcon } from "@phosphor-icons/react";
import { useState } from "react";
import Link from "next/link";

import StateMessage from "@/components/state-message";
import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/page-header";
import { Button } from "@/components/ui/button";
import TokenCard from "@/components/token-card";
import { getErrorMessage } from "@/lib/api-error";
import FadeIn from "@/components/fade-in";
import { useTokens } from "@/hooks";
import { routes } from "@/routes";

import AddCardTile from "./add-card-tile";
import CardStats from "./card-stats";
import CardPanel from "./card-panel";

export default function CardsView() {
  // routes or navigation
  const router = useRouter();
  const searchParams = useSearchParams();

  // variables
  // Home links here as /cards?uid=..., which opens that card's panel straight away.
  const uidFromUrl = searchParams.get("uid");

  // state
  const [selectedUid, setSelectedUid] = useState<string | null>(uidFromUrl);
  const [isPanelOpen, setIsPanelOpen] = useState(Boolean(uidFromUrl));

  // hooks
  const { data: tokens, isPending, isError, error, refetch } = useTokens();

  // variables
  const selectedToken = tokens?.find((token) => token.tag_uid === selectedUid) ?? null;

  // functions
  const openPanel = (tagUid: string) => {
    setSelectedUid(tagUid);
    setIsPanelOpen(true);
  };

  const handlePanelChange = (open: boolean) => {
    setIsPanelOpen(open);
    // Clear ?uid= so a refresh doesn't reopen the panel.
    if (!open && uidFromUrl) router.replace(routes.cards, { scroll: false });
  };

  return (
    <div className="flex flex-col gap-8">
      <FadeIn>
        <PageHeader
          title="Cards"
          description="Your cards, stickers and phone."
          action={
            <Button asChild variant="outline" size="lg" className="bg-card max-sm:size-12 max-sm:px-0">
              <Link href={routes.activate} aria-label="Add a card">
                <PlusIcon data-icon="inline-start" />
                <span className="max-sm:hidden">Add a card</span>
              </Link>
            </Button>
          }
        />
      </FadeIn>

      {isPending && (
        <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading">
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="h-24 rounded-3xl" />
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="h-48 rounded-[1.75rem]" />
            ))}
          </div>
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
        <>
          <FadeIn delay={0.05}>
            <CardStats tokens={tokens} />
          </FadeIn>

          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {tokens.map((token, index) => (
              <li key={token.tag_uid}>
                <TokenCard token={token} index={index} onSelect={() => openPanel(token.tag_uid)} />
              </li>
            ))}
            <li>
              <AddCardTile index={tokens.length} />
            </li>
          </ul>
        </>
      )}

      <CardPanel token={selectedToken} open={isPanelOpen && Boolean(selectedToken)} onOpenChange={handlePanelChange} />
    </div>
  );
}
