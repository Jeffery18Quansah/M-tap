"use client";

import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useState, type ComponentType } from "react";
import Link from "next/link";

import { StepLinkScene, StepStickScene, WalletScene } from "@/components/illustrations/scenes";
import { startLinking, submitLinkingCode } from "@/lib/linking";
import { easeOut } from "@/components/marketing/marketing-motion";
import { MtapLogo } from "@/components/brand/mtap-logo";

import NumberStep, { type LinkDetails } from "./number-step";
import ApproveStep from "./approve-step";
import CodeStep from "./code-step";
import DoneStep from "./done-step";
import FeeStep from "./fee-step";
import TagStep from "./tag-step";

type Step = "tag" | "number" | "fee" | "code" | "approve" | "done";

function LinkCodeScene({ className }: { className?: string }) {
  return <StepLinkScene className={className} variant="code" />;
}

function LinkFeeScene({ className }: { className?: string }) {
  return <StepLinkScene className={className} variant="fee" />;
}

// The picture beside each step, and which of the three progress bars it fills.
// artId stays the same when two steps share a picture, so it doesn't flicker between them.
const stepArt: Record<Step, { artId: string; Scene: ComponentType<{ className?: string }>; stage: 1 | 2 | 3 }> = {
  tag: { artId: "stick", Scene: StepStickScene, stage: 1 },
  number: { artId: "fee", Scene: LinkFeeScene, stage: 2 },
  fee: { artId: "fee", Scene: LinkFeeScene, stage: 2 },
  code: { artId: "code", Scene: LinkCodeScene, stage: 3 },
  approve: { artId: "fee", Scene: LinkFeeScene, stage: 3 },
  done: { artId: "wallet", Scene: WalletScene, stage: 3 },
};

const previousStep: Partial<Record<Step, Step>> = { number: "tag", fee: "number", code: "fee" };

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export default function ActivateFlow() {
  // routes or navigation
  const searchParams = useSearchParams();

  // variables
  // Scanning the QR code on the packaging opens /activate?uid=..., so the tag is already known.
  const uidParam = (searchParams.get("uid") ?? "").replace(/[^a-fA-F0-9]/g, "").toUpperCase();
  const uidFromQr = uidParam.length === 14 ? uidParam : null;

  // state
  const [step, setStep] = useState<Step>("tag");
  const [uid, setUid] = useState(uidFromQr ?? "");
  const [details, setDetails] = useState<LinkDetails | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const [isSubmittingCode, setIsSubmittingCode] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);

  // variables
  const { artId, Scene, stage } = stepArt[step];
  const backTo = previousStep[step];

  // functions
  const handleStart = () => {
    if (!details) return;

    setIsStarting(true);
    setStartError(null);
    startLinking({ tag_uid: uid, ...details })
      .then((attempt) => {
        setReference(attempt.reference);
        setCodeError(null);
        // Paystack only texts a code first for some numbers; otherwise the prompt is already on the phone.
        setStep(attempt.next_action === "send_otp" ? "code" : "approve");
      })
      .catch((error: unknown) => setStartError(messageOf(error, "We couldn't start the GH₵ 1.00 payment. Please try again.")))
      .finally(() => setIsStarting(false));
  };

  const handleCode = (code: string) => {
    if (!reference) return;

    setIsSubmittingCode(true);
    setCodeError(null);
    submitLinkingCode({ tag_uid: uid, code })
      .then(() => setStep("approve"))
      .catch((error: unknown) => setCodeError(messageOf(error, "That code didn't work. Please try again.")))
      .finally(() => setIsSubmittingCode(false));
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="border-b border-neutral-100">
        <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between px-5 sm:px-8">
          <MtapLogo height={32} />
          <Link href="/" className="text-sm font-semibold text-neutral-700 transition-colors hover:text-black">
            Back to site
          </Link>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-[1200px] flex-1 gap-10 px-5 py-8 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-12">
        {/* The picture for the current step: on top on phones, beside the form on desktop. */}
        <div className="order-1 lg:order-2">
          <div className="overflow-hidden rounded-[2rem] bg-[#FFF6D6]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={artId}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.35, ease: easeOut }}
              >
                <Scene className="mx-auto h-auto w-full max-w-[360px] lg:max-w-none" />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="order-2 mx-auto w-full max-w-md lg:order-1">
          <div className="mb-8 flex items-center justify-between">
            {backTo ? (
              <button
                type="button"
                onClick={() => setStep(backTo)}
                aria-label="Go back"
                className="flex size-11 items-center justify-center rounded-full border border-neutral-200 text-black transition-colors hover:border-black focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none"
              >
                <ArrowLeft className="size-5" aria-hidden="true" />
              </button>
            ) : (
              <span className="size-11" />
            )}
            {/* Three bars: your tag, your number, pay GH₵ 1.00. */}
            <div className="flex items-center gap-1.5" role="img" aria-label={`Step ${stage} of 3`}>
              {[1, 2, 3].map((bar) => (
                <span key={bar} className="h-1.5 w-8 overflow-hidden rounded-full bg-neutral-100">
                  <motion.span
                    className="block h-full rounded-full bg-black"
                    initial={false}
                    animate={{ width: bar <= stage ? "100%" : "0%" }}
                    transition={{ duration: 0.4, ease: easeOut }}
                  />
                </span>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {step === "tag" && (
                <TagStep
                  uidFromQr={uidFromQr}
                  onContinue={(value) => {
                    setUid(value);
                    setStep("number");
                  }}
                />
              )}
              {step === "number" && (
                <NumberStep
                  uid={uid}
                  defaults={details}
                  onContinue={(value) => {
                    setDetails(value);
                    setStartError(null);
                    setStep("fee");
                  }}
                />
              )}
              {step === "fee" && details && (
                <FeeStep uid={uid} details={details} isStarting={isStarting} errorMessage={startError} onConfirm={handleStart} />
              )}
              {step === "code" && details && (
                <CodeStep
                  phone_number={details.phone_number}
                  isSubmitting={isSubmittingCode}
                  isResending={isStarting}
                  errorMessage={codeError}
                  onSubmit={handleCode}
                  onResend={handleStart}
                />
              )}
              {step === "approve" && details && reference && (
                <ApproveStep
                  reference={reference}
                  phone_number={details.phone_number}
                  onLinked={() => setStep("done")}
                  onTryAgain={() => setStep("fee")}
                  onChangeNumber={() => setStep("number")}
                />
              )}
              {step === "done" && details && <DoneStep uid={uid} phone_number={details.phone_number} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
