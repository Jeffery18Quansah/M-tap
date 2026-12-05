"use client";

import { ArrowLeftIcon, ReceiptIcon, CreditCardIcon } from "@phosphor-icons/react";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { useState } from "react";
import Link from "next/link";

import { useCheckoutIntent, useCheckoutStatus, usePayReverseTap, useTokens } from "@/hooks";
import StepTransition from "@/components/step-transition";
import StepProgress from "@/components/step-progress";
import StateMessage from "@/components/state-message";
import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/api-error";
import FlowShell from "@/components/flow-shell";
import { Button } from "@/components/ui/button";
import { routes } from "@/routes";

import ApprovingStep from "./approving-step";
import ResultStep from "./result-step";
import ReviewStep from "./review-step";

export default function CheckoutView() {
  // state
  // The payment this page started; set once "Pay" succeeds.
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const hasPaid = transactionId !== null;

  // routes or navigation
  const searchParams = useSearchParams();

  // variables
  // The counter pod opens this page as /pay?tx=<transaction id> when a phone taps it.
  const txId = searchParams.get("tx") ?? "";

  // hooks
  const intent = useCheckoutIntent(txId);
  const tokens = useTokens();
  const pay = usePayReverseTap();
  const status = useCheckoutStatus(transactionId);

  // variables
  // Pay with this phone's own token if there is one, otherwise any active card.
  const activeTokens = tokens.data?.filter((token) => token.status === "ACTIVE") ?? [];
  const payingToken = activeTokens.find((token) => token.token_type === "VIRTUAL_HCE") ?? activeTokens[0] ?? null;
  const settlementState = hasPaid ? status.data?.settlement_state : undefined;
  const isFinished = settlementState !== undefined && settlementState !== "PENDING";
  const stage = isFinished ? 3 : hasPaid ? 2 : 1;

  // functions
  const handlePay = () => {
    if (!payingToken) return;

    pay.mutate({ tx_id: txId, tag_uid: payingToken.tag_uid }, { onSuccess: setTransactionId });
  };

  const handleTryAgain = () => {
    pay.reset();
    setTransactionId(null);
    // The backend reopens the pod's payment after a decline or timeout; reload it before paying again.
    intent.refetch();
  };

  // Shared frame for every state of this page.
  const renderPage = (content: ReactNode, showBack: boolean) => (
    <FlowShell
      illustration="/illustrations/wallet/pay.svg"
      title={
        <>
          Pay with a <span className="text-primary">tap.</span>
        </>
      }
      description="Check the amount, then approve it with your mobile money PIN."
    >
      <header className="flex h-12 items-center justify-between">
        {showBack ? (
          <Button asChild variant="outline" size="icon-lg" className="rounded-full bg-card">
            <Link href={routes.home} aria-label="Back to home">
              <ArrowLeftIcon size={20} />
            </Link>
          </Button>
        ) : (
          <span />
        )}
        <StepProgress stage={stage} />
      </header>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col pt-8 pb-10 lg:justify-center lg:py-10">{content}</div>
    </FlowShell>
  );

  if (!txId) {
    return renderPage(
      <div className="rounded-[1.75rem] border bg-card">
        <StateMessage
          icon={<ReceiptIcon size={24} aria-hidden="true" />}
          title="No payment found"
          description="Tap your phone on the M-Tap counter pod again to start a payment."
          action={
            <Button asChild variant="outline" className="rounded-full">
              <Link href={routes.home}>Go home</Link>
            </Button>
          }
        />
      </div>,
      true,
    );
  }

  if (intent.isPending || tokens.isPending) {
    return renderPage(
      <div className="flex flex-col items-center gap-4" aria-busy="true" aria-label="Loading payment">
        <Skeleton className="size-16 rounded-2xl" />
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-12 w-52" />
        <Skeleton className="mt-6 h-28 w-full rounded-3xl" />
        <Skeleton className="h-12 w-full rounded-full" />
      </div>,
      true,
    );
  }

  if (intent.isError || tokens.isError) {
    return renderPage(
      <div className="rounded-[1.75rem] border bg-card">
        <ErrorMessage
          title="We couldn't load this payment"
          description={getErrorMessage(intent.error ?? tokens.error, "Please check your connection and try again.")}
          onRetry={() => {
            intent.refetch();
            tokens.refetch();
          }}
        />
      </div>,
      true,
    );
  }

  // Checked only before paying: once this page has started the payment the intent is CLAIMED,
  // and the query refetches when the customer comes back from approving in their MoMo app.
  if (!hasPaid && intent.data.status !== "OPEN") {
    const isExpired = intent.data.status === "EXPIRED";

    return renderPage(
      <div className="rounded-[1.75rem] border bg-card">
        <StateMessage
          icon={<ReceiptIcon size={24} aria-hidden="true" />}
          title={isExpired ? "This payment has expired" : "This payment has already been started"}
          description="Tap your phone on the M-Tap counter pod again to start a new payment."
          action={
            <Button asChild variant="outline" className="rounded-full">
              <Link href={routes.home}>Go home</Link>
            </Button>
          }
        />
      </div>,
      true,
    );
  }

  if (!payingToken) {
    return renderPage(
      <div className="rounded-[1.75rem] border bg-card">
        <StateMessage
          icon={<CreditCardIcon size={24} aria-hidden="true" />}
          title="No active card to pay with"
          description="Add a card, or unfreeze one, then tap the counter pod again."
          action={
            <Button asChild className="rounded-full">
              <Link href={routes.cards}>Go to cards</Link>
            </Button>
          }
        />
      </div>,
      true,
    );
  }

  return renderPage(
    <StepTransition stepKey={isFinished ? "result" : hasPaid ? "approving" : "review"}>
      {!hasPaid && (
        <ReviewStep
          intent={intent.data}
          token={payingToken}
          isPaying={pay.isPending}
          errorMessage={pay.error ? getErrorMessage(pay.error, "We couldn't start the payment. Please try again.") : undefined}
          onPay={handlePay}
        />
      )}
      {hasPaid && !isFinished && <ApprovingStep amount={intent.data.amount_pesewas} />}
      {isFinished && settlementState && (
        <ResultStep intent={intent.data} state={settlementState} onTryAgain={handleTryAgain} />
      )}
    </StepTransition>,
    !hasPaid,
  );
}
