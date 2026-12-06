"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

import { useRequestLoginOtp, useSession, useVerifyLoginOtp } from "@/hooks";
import FullScreenLoader from "@/components/full-screen-loader";
import StepTransition from "@/components/step-transition";
import FlowShell from "@/components/flow-shell";
import Logo from "@/components/logo";
import { siteUrl } from "@/lib/site";
import OtpForm from "@/components/otp-form";
import { getErrorMessage } from "@/lib/api-error";
import { maskPhone } from "@/lib/phone";
import { routes } from "@/routes";

import PhoneStep from "./phone-step";

export default function LoginFlow() {
  // state
  const [phone, setPhone] = useState<string | null>(null);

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
  const nextPath = nextParam?.startsWith("/") && !nextParam.startsWith("//") ? nextParam : routes.live;

  // effect
  useEffect(() => {
    if (session) router.replace(nextPath);
  }, [session, nextPath, router]);

  // functions
  const handlePhoneSubmit = (e164: string) => {
    requestOtp.mutate(e164, { onSuccess: () => setPhone(e164) });
  };

  const handleCodeSubmit = (code: string) => {
    if (!phone) return;
    verifyOtp.mutate({ phone, otp: code });
  };

  const handleChangeNumber = () => {
    verifyOtp.reset();
    setPhone(null);
  };

  if (isSessionPending || session) {
    return <FullScreenLoader />;
  }

  return (
    <FlowShell
      logoHref={siteUrl}
      illustration="/illustrations/merchant/sign-in.svg"
      title={
        <>
          Every tap, <span className="text-primary">live.</span>
        </>
      }
      description="Watch payments land at your counter, check your pods and reconcile your till."
    >
      <Logo href={siteUrl} className="h-9 lg:hidden" />

      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
        <StepTransition stepKey={phone ? "otp" : "phone"}>
          {phone ? (
            <div className="flex flex-col gap-4">
              <OtpForm
                destination={maskPhone(phone)}
                isSubmitting={verifyOtp.isPending}
                isResending={requestOtp.isPending}
                errorMessage={verifyOtp.error ? getErrorMessage(verifyOtp.error, "That code didn't work.") : undefined}
                // The backend doesn't say whether a number is registered, so a missing SMS is the only sign of a wrong number.
                hint="No SMS after a minute? Check this is the number registered to your business."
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
            <PhoneStep
              isSubmitting={requestOtp.isPending}
              errorMessage={requestOtp.error ? getErrorMessage(requestOtp.error, "We couldn't send a code.") : undefined}
              onSubmit={handlePhoneSubmit}
            />
          )}
        </StepTransition>
      </div>

      <div className="flex flex-col gap-3 text-center">
        {!phone && (
          <p className="text-sm text-muted-foreground">
            New to M-Tap?{" "}
            <Link href={routes.register} className="font-semibold text-foreground underline-offset-4 hover:underline">
              Register your shop
            </Link>
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          By continuing you agree to the M-Tap{" "}
          <a href={`${siteUrl}/terms`} className="underline underline-offset-2 hover:text-foreground">
            terms of use
          </a>
          .
        </p>
      </div>
    </FlowShell>
  );
}
