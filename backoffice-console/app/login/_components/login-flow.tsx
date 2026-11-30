"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { useSession, useSignIn, useVerifyMfa } from "@/hooks";
import FullScreenLoader from "@/components/full-screen-loader";
import StepTransition from "@/components/step-transition";
import type { SignInFormValues } from "@/schemas/auth";
import { getErrorMessage } from "@/lib/api-error";
import FlowShell from "@/components/flow-shell";
import Logo from "@/components/logo";
import { routes } from "@/routes";

import CredentialsStep from "./credentials-step";
import MfaStep from "./mfa-step";

export default function LoginFlow() {
  // state
  // Set once the email and password are accepted; then we ask for the authenticator code.
  const [email, setEmail] = useState<string | null>(null);

  // hooks
  const { data: session, isPending: isSessionPending } = useSession();
  const signIn = useSignIn();
  const verifyMfa = useVerifyMfa();

  // routes or navigation
  const router = useRouter();
  const searchParams = useSearchParams();

  // variables
  // Only allow same-site paths, so ?next= can't send people to another website.
  const nextParam = searchParams.get("next");
  const nextPath = nextParam?.startsWith("/") && !nextParam.startsWith("//") ? nextParam : routes.overview;

  // effect
  useEffect(() => {
    if (session) router.replace(nextPath);
  }, [session, nextPath, router]);

  // functions
  const handleCredentials = (values: SignInFormValues) => {
    signIn.mutate(values, { onSuccess: () => setEmail(values.email) });
  };

  const handleCode = (code: string) => {
    if (email) verifyMfa.mutate({ email, code });
  };

  if (isSessionPending || session) {
    return <FullScreenLoader />;
  }

  return (
    <FlowShell
      illustration="/illustrations/backoffice/sign-in.svg"
      title={
        <>
          Run the switch, <span className="text-primary">safely.</span>
        </>
      }
      description="Telemetry, merchants, terminals, token inventory and the audit trail, for Boron Labs staff."
    >
      <div className="flex items-center gap-3 lg:hidden">
        <Logo className="h-9" />
        <span className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Backoffice</span>
      </div>

      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
        <StepTransition stepKey={email ? "mfa" : "credentials"}>
          {email ? (
            <MfaStep
              email={email}
              isSubmitting={verifyMfa.isPending}
              errorMessage={verifyMfa.error ? getErrorMessage(verifyMfa.error, "That code didn't work.") : undefined}
              onSubmit={handleCode}
              onBack={() => {
                verifyMfa.reset();
                setEmail(null);
              }}
            />
          ) : (
            <CredentialsStep
              isSubmitting={signIn.isPending}
              errorMessage={signIn.error ? getErrorMessage(signIn.error, "We couldn't sign you in.") : undefined}
              onSubmit={handleCredentials}
            />
          )}
        </StepTransition>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Staff only. Access is limited to the Boron Labs network and every action is logged.
      </p>
    </FlowShell>
  );
}
