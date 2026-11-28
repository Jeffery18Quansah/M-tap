"use client";

import { ArrowLeftIcon } from "@phosphor-icons/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

import { useInitiatePairing, useSession, useVerifyPairing } from "@/hooks";
import { isValidUid, normaliseUid } from "@/lib/token";
import StepTransition from "@/components/step-transition";
import StepProgress from "@/components/step-progress";
import { getErrorMessage } from "@/lib/api-error";
import FlowShell from "@/components/flow-shell";
import { Button } from "@/components/ui/button";
import OtpForm from "@/components/otp-form";
import { maskPhone } from "@/lib/phone";
import { routes } from "@/routes";

import NfcScanStep from "./nfc-scan-step";
import QrScanStep from "./qr-scan-step";
import ConfirmStep from "./confirm-step";
import ManualStep from "./manual-step";
import MethodStep from "./method-step";
import DoneStep from "./done-step";

export type ActivationStep = "method" | "scan" | "nfc" | "manual" | "confirm" | "verify" | "done";

// Which of the three progress segments each step belongs to.
const stageOf: Record<ActivationStep, 1 | 2 | 3> = {
  method: 1,
  scan: 1,
  nfc: 1,
  manual: 1,
  confirm: 2,
  verify: 2,
  done: 3,
};

const SEND_CODE_ERROR = "We couldn't send a code for this card. Check the code and try again.";
const VERIFY_ERROR = "That code is incorrect or has expired.";

export default function ActivationFlow() {
  // routes or navigation
  const searchParams = useSearchParams();

  // variables
  // Scanning the packaging QR with the phone's camera app opens /activate?uid=...,
  // so the card is already known and we can skip straight to confirming.
  const uidFromUrl = normaliseUid(searchParams.get("uid") ?? "");
  const hasUidFromUrl = isValidUid(uidFromUrl);

  // state
  const [step, setStep] = useState<ActivationStep>(hasUidFromUrl ? "confirm" : "method");
  const [uid, setUid] = useState(hasUidFromUrl ? uidFromUrl : "");

  // hooks
  const { data: session } = useSession();
  const initiatePairing = useInitiatePairing();
  const verifyPairing = useVerifyPairing();

  // variables
  const phone = session?.phone_number ?? "";
  const previousStep: Partial<Record<ActivationStep, ActivationStep>> = {
    scan: "method",
    nfc: "method",
    manual: "method",
    confirm: hasUidFromUrl ? undefined : "method",
    verify: "confirm",
  };

  // functions
  const handleUidFound = (foundUid: string) => {
    setUid(foundUid);
    initiatePairing.reset();
    setStep("confirm");
  };

  const handleSendCode = () => {
    initiatePairing.mutate({ tag_uid: uid, phone_number: phone }, { onSuccess: () => setStep("verify") });
  };

  const handleVerify = (otp: string) => {
    verifyPairing.mutate({ tag_uid: uid, otp }, { onSuccess: () => setStep("done") });
  };

  const goBack = () => {
    const previous = previousStep[step];
    if (!previous) return;

    verifyPairing.reset();
    setStep(previous);
  };

  return (
    <FlowShell
      illustration="/illustrations/wallet/add-card.svg"
      title={
        <>
          Add a card in <span className="text-primary">under a minute.</span>
        </>
      }
      description="Scan it, tap it or type the code, then confirm with a text message."
    >
      <header className="flex h-12 items-center justify-between">
        {step === "done" ? (
          <span />
        ) : previousStep[step] ? (
          <Button variant="outline" size="icon-lg" className="rounded-full bg-card" onClick={goBack} aria-label="Go back">
            <ArrowLeftIcon size={20} />
          </Button>
        ) : (
          <Button asChild variant="outline" size="icon-lg" className="rounded-full bg-card">
            <Link href={routes.home} aria-label="Back to home">
              <ArrowLeftIcon size={20} />
            </Link>
          </Button>
        )}
        <StepProgress stage={stageOf[step]} />
      </header>

      {/* Phone: content starts near the top. Desktop: centred in the panel. */}
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col pt-8 pb-10 lg:justify-center lg:py-10">
        <StepTransition stepKey={step}>
          {step === "method" && <MethodStep onSelect={setStep} />}
          {step === "scan" && <QrScanStep onFound={handleUidFound} onManual={() => setStep("manual")} />}
          {step === "nfc" && <NfcScanStep onFound={handleUidFound} onManual={() => setStep("manual")} />}
          {step === "manual" && <ManualStep onSubmit={handleUidFound} />}
          {step === "confirm" && (
            <ConfirmStep
              uid={uid}
              phone={phone}
              isSending={initiatePairing.isPending}
              errorMessage={initiatePairing.error ? getErrorMessage(initiatePairing.error, SEND_CODE_ERROR) : undefined}
              onSend={handleSendCode}
            />
          )}
          {step === "verify" && (
            <OtpForm
              destination={maskPhone(phone)}
              isSubmitting={verifyPairing.isPending}
              isResending={initiatePairing.isPending}
              errorMessage={verifyPairing.error ? getErrorMessage(verifyPairing.error, VERIFY_ERROR) : undefined}
              onSubmit={handleVerify}
              onResend={() => initiatePairing.mutate({ tag_uid: uid, phone_number: phone })}
            />
          )}
          {step === "done" && <DoneStep uid={uid} />}
        </StepTransition>
      </div>
    </FlowShell>
  );
}
