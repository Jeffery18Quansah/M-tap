"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

import { useRequestLoginOtp, useSession, useVerifyLoginOtp } from "@/hooks";
import FullScreenLoader from "@/components/full-screen-loader";
import StepTransition from "@/components/step-transition";
import FlowShell from "@/components/flow-shell";
import Logo from "@/components/logo";
import OtpForm from "@/components/otp-form";
import { getErrorMessage } from "@/lib/api-error";
import { DEMO_LOGIN_CODE, DEMO_NEW_CUSTOMER_HINT } from "@/lib/mock-api";
import { maskPhone } from "@/lib/phone";
import { routes } from "@/routes";

import PhoneStep from "./phone-step";
import NoTagStep from "./no-tag-step";

export default function LoginFlow() {
  // state
  const [phone, setPhone] = useState<string | null>(null);
  // A number with no tag linked can't sign in; it's sent to link a tag instead.
  const [unlinkedPhone, setUnlinkedPhone] = useState<string | null>(null);

  // hooks
  const { data: session, isPending: isSessionPending } = useSession();
  const requestOtp = useRequestLoginOtp();
  const verifyOtp = useVerifyLoginOtp();

  // routes or navigation
  const router = useRouter();
  const searchParams = useSearchParams();

  // variables
  // Only allow same-site paths, so ?next= can't send people to another website.
  const nextParam = searchParams.get("next");
  const nextPath = nextParam?.startsWith("/") && !nextParam.startsWith("//") ? nextParam : routes.home;

  // effect
  useEffect(() => {
    if (session) router.replace(nextPath);
  }, [session, nextPath, router]);

  // functions
  const handlePhoneSubmit = (e164: string) => {
    requestOtp.mutate(e164, {
      onSuccess: (check) => (check.has_linked_tag ? setPhone(e164) : setUnlinkedPhone(e164)),
    });
  };

  const handleCodeSubmit = (code: string) => {
    if (!phone) return;
    verifyOtp.mutate({ phone, otp: code });
  };

  const handleChangeNumber = () => {
    verifyOtp.reset();
    requestOtp.reset();
    setPhone(null);
    setUnlinkedPhone(null);
  };

  if (isSessionPending || session) {
    return <FullScreenLoader />;
  }

  return (
    <FlowShell
      illustration="/illustrations/wallet/sign-in.svg"
      title={
        <>
          Tap. Pay. <span className="text-primary">Done.</span>
        </>
      }
      description="Your M-Tap cards, spending limit and receipts, all in one place."
    >
      <Logo className="h-9 lg:hidden" />

      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
        <StepTransition stepKey={phone ? "otp" : unlinkedPhone ? "no-tag" : "phone"}>
          {unlinkedPhone ? (
            <NoTagStep phone={unlinkedPhone} onChangeNumber={handleChangeNumber} />
          ) : phone ? (
            <div className="flex flex-col gap-4">
              <OtpForm
                destination={maskPhone(phone)}
                isSubmitting={verifyOtp.isPending}
                isResending={requestOtp.isPending}
                errorMessage={verifyOtp.error ? getErrorMessage(verifyOtp.error, "That code didn't work.") : undefined}
                hint={
                  <p className="text-sm text-muted-foreground">
                    Demo mode: no SMS is sent. Use code {DEMO_LOGIN_CODE}.
                  </p>
                }
                onSubmit={handleCodeSubmit}
                onResend={() => requestOtp.mutate(phone)}
              />
              <button
                type="button"
                onClick={handleChangeNumber}
                className="text-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Use a different number
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              <PhoneStep
                isSubmitting={requestOtp.isPending}
                errorMessage={requestOtp.error ? getErrorMessage(requestOtp.error, "We couldn't send a code.") : undefined}
                onSubmit={handlePhoneSubmit}
              />
              <p className="text-center text-sm text-muted-foreground">
                New to M-Tap?{" "}
                <Link href={routes.activate} className="font-semibold text-foreground underline-offset-4 hover:underline">
                  Link your tag
                </Link>
              </p>
              <p className="text-center text-xs text-muted-foreground">
                Demo mode: {DEMO_NEW_CUSTOMER_HINT} have no tag yet, so they show the linking route.
              </p>
            </div>
          )}
        </StepTransition>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        By continuing you agree to the M-Tap terms of use.
      </p>
    </FlowShell>
  );
}
