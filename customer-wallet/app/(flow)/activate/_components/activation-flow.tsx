"use client";

import { ArrowLeftIcon } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

import { useLinkingStatus, useSession, useStartLinking, useSubmitLinkingCode, sessionQueryKey, tokensQueryKey } from "@/hooks";
import FullScreenLoader from "@/components/full-screen-loader";
import { isValidUid, normaliseUid } from "@/lib/token";
import StepTransition from "@/components/step-transition";
import { DEMO_PAYSTACK_CODE } from "@/lib/mock-api";
import StepProgress from "@/components/step-progress";
import { getErrorMessage } from "@/lib/api-error";
import FlowShell from "@/components/flow-shell";
import { Button } from "@/components/ui/button";
import OtpForm from "@/components/otp-form";
import { maskPhone } from "@/lib/phone";
import { routes } from "@/routes";

import NumberStep, { type LinkDetails } from "./number-step";
import NfcScanStep from "./nfc-scan-step";
import ApproveStep from "./approve-step";
import QrScanStep from "./qr-scan-step";
import ManualStep from "./manual-step";
import MethodStep from "./method-step";
import DoneStep from "./done-step";
import FeeStep from "./fee-step";

export type ActivationStep = "method" | "scan" | "nfc" | "manual" | "number" | "fee" | "code" | "approve";

// Which of the three progress bars each step fills: find the tag, your number, pay GH₵ 1.00.
const stageOf: Record<ActivationStep, 1 | 2 | 3> = {
  method: 1,
  scan: 1,
  nfc: 1,
  manual: 1,
  number: 2,
  fee: 2,
  code: 3,
  approve: 3,
};

const START_ERROR = "We couldn't start the GH₵ 1.00 payment. Please try again.";
const CODE_ERROR = "That code didn't work. Check the SMS from Paystack and try again.";

export default function ActivationFlow() {
  // routes or navigation
  const searchParams = useSearchParams();

  // variables
  // Scanning the packaging QR with the phone's camera app opens /activate?uid=...,
  // so the tag is already known and we can skip straight to the number.
  const uidFromUrl = normaliseUid(searchParams.get("uid") ?? "");
  const hasUidFromUrl = isValidUid(uidFromUrl);

  // state
  const [step, setStep] = useState<ActivationStep>(hasUidFromUrl ? "number" : "method");
  const [uid, setUid] = useState(hasUidFromUrl ? uidFromUrl : "");
  const [details, setDetails] = useState<LinkDetails | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  // Remembered from the start, because linking a first tag signs the customer in part-way through.
  const [isFirstTag, setIsFirstTag] = useState<boolean | null>(null);

  // hooks
  const queryClient = useQueryClient();
  const { data: session, isPending: isSessionPending } = useSession();
  const startLinking = useStartLinking();
  const submitCode = useSubmitLinkingCode();
  const linkingStatus = useLinkingStatus(step === "approve" ? reference : null);

  // variables
  if (!isSessionPending && isFirstTag === null) setIsFirstTag(!session);
  const fixedPhone = isFirstTag ? null : (session?.phone_number ?? null);
  const status = linkingStatus.data?.status;
  const isLinked = step === "approve" && status === "LINKED";
  const previousStep: Partial<Record<ActivationStep, ActivationStep>> = {
    scan: "method",
    nfc: "method",
    manual: "method",
    number: hasUidFromUrl ? undefined : "method",
    fee: "number",
    code: "fee",
  };
  const exitHref = isFirstTag ? routes.login : routes.home;

  // effect
  // Once linked, refresh the card list and the session (a first-time customer is now signed in).
  useEffect(() => {
    if (!isLinked) return;

    queryClient.invalidateQueries({ queryKey: tokensQueryKey });
    queryClient.invalidateQueries({ queryKey: sessionQueryKey });
  }, [isLinked, queryClient]);

  // functions
  const handleUidFound = (foundUid: string) => {
    setUid(foundUid);
    setStep("number");
  };

  const handleDetails = (value: LinkDetails) => {
    setDetails(value);
    startLinking.reset();
    setStep("fee");
  };

  const handleStart = () => {
    if (!details) return;

    startLinking.mutate(
      { tag_uid: uid, ...details },
      {
        onSuccess: (attempt) => {
          setReference(attempt.reference);
          submitCode.reset();
          setStep("code");
        },
      },
    );
  };

  const handleCode = (code: string) => {
    if (!reference) return;

    submitCode.mutate({ reference, code }, { onSuccess: () => setStep("approve") });
  };

  const goBack = () => {
    const previous = previousStep[step];
    if (previous) setStep(previous);
  };

  if (isSessionPending) return <FullScreenLoader />;

  return (
    <FlowShell
      illustration="/illustrations/wallet/add-card.svg"
      title={
        isFirstTag ? (
          <>
            Link your tag to <span className="text-primary">get started.</span>
          </>
        ) : (
          <>
            Link a new tag in <span className="text-primary">a few steps.</span>
          </>
        )
      }
      description="Find your tag, choose the number that pays, then approve a one-off GH₵ 1.00 linking fee."
    >
      <header className="flex h-12 items-center justify-between">
        {isLinked || step === "approve" ? (
          <span />
        ) : previousStep[step] ? (
          <Button variant="outline" size="icon-lg" className="rounded-full bg-card" onClick={goBack} aria-label="Go back">
            <ArrowLeftIcon size={20} />
          </Button>
        ) : (
          <Button asChild variant="outline" size="icon-lg" className="rounded-full bg-card">
            <Link href={exitHref} aria-label={isFirstTag ? "Back to sign in" : "Back to home"}>
              <ArrowLeftIcon size={20} />
            </Link>
          </Button>
        )}
        <StepProgress stage={isLinked ? 3 : stageOf[step]} />
      </header>

      {/* Phone: content starts near the top. Desktop: centred in the panel. */}
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col pt-8 pb-10 lg:justify-center lg:py-10">
        <StepTransition stepKey={isLinked ? "done" : step}>
          {step === "method" && <MethodStep onSelect={setStep} />}
          {step === "scan" && <QrScanStep onFound={handleUidFound} onManual={() => setStep("manual")} />}
          {step === "nfc" && <NfcScanStep onFound={handleUidFound} onManual={() => setStep("manual")} />}
          {step === "manual" && <ManualStep onSubmit={handleUidFound} />}
          {step === "number" && (
            <NumberStep
              uid={uid}
              fixedPhone={fixedPhone}
              defaults={details ?? { network: session?.network }}
              onSubmit={handleDetails}
            />
          )}
          {step === "fee" && details && (
            <FeeStep
              uid={uid}
              details={details}
              isStarting={startLinking.isPending}
              errorMessage={startLinking.error ? getErrorMessage(startLinking.error, START_ERROR) : undefined}
              onConfirm={handleStart}
            />
          )}
          {step === "code" && details && (
            <OtpForm
              destination={maskPhone(details.phone_number)}
              description={
                <>
                  Paystack sent a 6-digit code to{" "}
                  <span className="font-medium text-foreground tabular-nums">{maskPhone(details.phone_number)}</span>.
                  Entering it sends the GH₵ 1.00 prompt to your phone.
                </>
              }
              isSubmitting={submitCode.isPending}
              isResending={startLinking.isPending}
              errorMessage={submitCode.error ? getErrorMessage(submitCode.error, CODE_ERROR) : undefined}
              hint={
                <p className="text-sm text-muted-foreground">
                  Demo mode: no SMS is sent. Use {DEMO_PAYSTACK_CODE}. Try 000000 (declined), 111111 (low balance) or
                  999999 (no answer).
                </p>
              }
              onSubmit={handleCode}
              onResend={handleStart}
            />
          )}
          {step === "approve" && details && !isLinked && (
            <ApproveStep
              phone={details.phone_number}
              status={status}
              loadErrorMessage={linkingStatus.isError ? getErrorMessage(linkingStatus.error, "Please check again.") : undefined}
              onRetryLoad={() => linkingStatus.refetch()}
              onTryAgain={() => setStep("fee")}
              onChangeNumber={() => setStep("number")}
            />
          )}
          {isLinked && details && <DoneStep uid={uid} phone={details.phone_number} isFirstTag={Boolean(isFirstTag)} />}
        </StepTransition>
      </div>
    </FlowShell>
  );
}
