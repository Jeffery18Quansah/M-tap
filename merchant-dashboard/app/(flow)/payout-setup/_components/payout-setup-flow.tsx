"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeftIcon } from "@phosphor-icons/react";
import { useState } from "react";
import Link from "next/link";

import { useRequestPayoutOtp, useResolvePayoutAccount, useSavePayoutAccount, useSession, useSignOut } from "@/hooks";
import type { PayoutAccountModel, ResolvePayoutPayload } from "@/models/payout";
import StepTransition from "@/components/step-transition";
import StepProgress from "@/components/step-progress";
import StepHeading from "@/components/step-heading";
import { getErrorMessage } from "@/lib/api-error";
import FlowShell from "@/components/flow-shell";
import OtpForm from "@/components/otp-form";
import { isOwner } from "@/models/merchant";
import { maskPhone } from "@/lib/phone";
import { Button } from "@/components/ui/button";
import { routes } from "@/routes";

import DetailsStep from "./details-step";
import ConfirmStep from "./confirm-step";
import IntroStep from "./intro-step";
import DoneStep from "./done-step";

// confirm → code: the backend texts the owner a code before the payout account can change.
type SetupStep = "intro" | "details" | "confirm" | "code" | "done";

const stageOf: Record<SetupStep, 1 | 2 | 3> = { intro: 1, details: 1, confirm: 2, code: 2, done: 3 };

export default function PayoutSetupFlow() {
  // routes or navigation
  const router = useRouter();
  const searchParams = useSearchParams();

  // variables
  // ?change=1 comes from Account: skip the intro and let them go back.
  const isChanging = searchParams.get("change") === "1";

  // state
  const [step, setStep] = useState<SetupStep>(isChanging ? "details" : "intro");
  const [details, setDetails] = useState<ResolvePayoutPayload | null>(null);
  const [accountName, setAccountName] = useState("");
  const [createdAccount, setCreatedAccount] = useState<PayoutAccountModel | null>(null);

  // hooks
  const { data: session } = useSession();
  const resolveAccount = useResolvePayoutAccount();
  const requestOtp = useRequestPayoutOtp();
  const saveAccount = useSavePayoutAccount();
  const signOut = useSignOut();

  // functions
  const handleDetails = (payload: ResolvePayoutPayload) => {
    resolveAccount.mutate(payload, {
      onSuccess: ({ account_name }) => {
        setDetails(payload);
        setAccountName(account_name);
        setStep("confirm");
      },
    });
  };

  // A brand-new owner who signed up minutes ago has just proved their number, so the backend
  // may say no code is needed: then save straight away instead of asking for one.
  const handleConfirm = () => {
    saveAccount.reset();
    requestOtp.mutate(undefined, {
      onSuccess: ({ code_required }) => (code_required ? setStep("code") : save()),
    });
  };

  const save = (otp?: string) => {
    if (!details) return;

    saveAccount.mutate(
      { ...details, otp },
      {
        onSuccess: (account) => {
          setCreatedAccount(account);
          setStep("done");
        },
      },
    );
  };

  const handleBack = () => {
    if (step === "code") {
      saveAccount.reset();
      setStep("confirm");
    } else if (step === "confirm") {
      requestOtp.reset();
      setStep("details");
    } else if (step === "details" && !isChanging) {
      setStep("intro");
    }
  };

  // variables
  const showBackButton = step === "confirm" || step === "code" || (step === "details" && !isChanging);
  // Only the owner can change where the money goes (the backend enforces this too).
  const isBlocked = Boolean(session && !isOwner(session.role));

  return (
    <FlowShell
      illustration="/illustrations/merchant/payouts.svg"
      title={
        <>
          Get paid <span className="text-primary">automatically.</span>
        </>
      }
      description="Money from every tap is paid out through Paystack to your mobile money wallet or bank account."
    >
      <header className="flex h-12 items-center justify-between">
        {showBackButton ? (
          <Button variant="outline" size="icon-lg" className="rounded-full bg-card" onClick={handleBack} aria-label="Go back">
            <ArrowLeftIcon size={20} />
          </Button>
        ) : isChanging && step === "details" ? (
          <Button asChild variant="outline" size="icon-lg" className="rounded-full bg-card">
            <Link href={routes.account} aria-label="Back to account">
              <ArrowLeftIcon size={20} />
            </Link>
          </Button>
        ) : (
          <span />
        )}
        <StepProgress stage={stageOf[step]} />
      </header>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col pt-8 pb-10 lg:justify-center lg:py-10">
        {isBlocked ? (
          <div className="flex flex-col gap-7">
            <StepHeading
              title="Ask the business owner"
              description="Only the owner of this business can set up or change where payouts go."
            />
            <Button asChild size="lg">
              <Link href={routes.live}>Back to the dashboard</Link>
            </Button>
          </div>
        ) : (
        <StepTransition stepKey={step}>
          {step === "intro" && <IntroStep businessName={session?.business_name ?? ""} onStart={() => setStep("details")} />}
          {step === "details" && (
            <DetailsStep
              initialValues={details}
              isChecking={resolveAccount.isPending}
              errorMessage={
                resolveAccount.error ? getErrorMessage(resolveAccount.error, "We couldn't check that account.") : undefined
              }
              onSubmit={handleDetails}
            />
          )}
          {step === "confirm" && details && (
            <ConfirmStep
              details={details}
              accountName={accountName}
              businessName={session?.business_name ?? ""}
              isCreating={requestOtp.isPending || saveAccount.isPending}
              errorMessage={
                requestOtp.error
                  ? getErrorMessage(requestOtp.error, "We couldn't send a code. Please try again.")
                  : saveAccount.error
                    ? getErrorMessage(saveAccount.error, "We couldn't save that account. Please try again.")
                    : undefined
              }
              onConfirm={handleConfirm}
              onEdit={handleBack}
            />
          )}
          {step === "code" && session && (
            <OtpForm
              destination={maskPhone(session.phone_number)}
              isSubmitting={saveAccount.isPending}
              isResending={requestOtp.isPending}
              errorMessage={
                saveAccount.error
                  ? getErrorMessage(saveAccount.error, "We couldn't save that account. Please try again.")
                  : undefined
              }
              onSubmit={(otp: string) => save(otp)}
              onResend={() => requestOtp.mutate()}
            />
          )}
          {step === "done" && createdAccount && <DoneStep account={createdAccount} isChanging={isChanging} />}
        </StepTransition>
        )}
      </div>

      {/* New merchants can't skip this step, so give them a way out. */}
      {!isChanging && step !== "done" && (
        <p className="text-center text-sm text-muted-foreground">
          Not the right business?{" "}
          <button
            type="button"
            onClick={() => signOut.mutate(undefined, { onSettled: () => router.replace(routes.login) })}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Sign out
          </button>
        </p>
      )}
    </FlowShell>
  );
}
