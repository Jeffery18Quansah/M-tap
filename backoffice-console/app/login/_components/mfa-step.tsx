"use client";

import { useEffect, useRef, useState } from "react";
import { REGEXP_ONLY_DIGITS } from "input-otp";

import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import StepHeading from "@/components/step-heading";
import { Button } from "@/components/ui/button";
import { DEMO_MFA_CODE } from "@/lib/mock-api";

const CODE_LENGTH = 6;

interface MfaStepInterface {
  email: string;
  isSubmitting: boolean;
  errorMessage?: string;
  onSubmit: (code: string) => void;
  onBack: () => void;
}

// Mandatory MFA (from the spec): a 6-digit code from the staff member's authenticator app.
// It's not an SMS, so there's no "resend"; a new code appears in the app every 30 seconds.
export default function MfaStep({ email, isSubmitting, errorMessage, onSubmit, onBack }: MfaStepInterface) {
  // state
  const [code, setCode] = useState("");
  const [shownError, setShownError] = useState(errorMessage);

  // hooks
  const inputRef = useRef<HTMLInputElement>(null);

  // variables
  // After a wrong code, empty the boxes so the next one can be typed straight away
  // (adjusted during render, as React's docs recommend, rather than in an effect).
  if (errorMessage !== shownError) {
    setShownError(errorMessage);
    if (errorMessage) setCode("");
  }

  // effect
  // The input is disabled while checking, which drops focus; put it back after an error.
  useEffect(() => {
    if (errorMessage) inputRef.current?.focus();
  }, [errorMessage]);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (code.length === CODE_LENGTH) onSubmit(code);
      }}
      className="flex flex-col gap-7"
    >
      <StepHeading
        title="Two-step check"
        description={
          <>
            Enter the 6-digit code from your authenticator app for{" "}
            <span className="font-medium text-foreground">{email}</span>.
          </>
        }
      />

      <div className="flex flex-col gap-2">
        <InputOTP
          ref={inputRef}
          maxLength={CODE_LENGTH}
          pattern={REGEXP_ONLY_DIGITS}
          value={code}
          onChange={setCode}
          onComplete={onSubmit}
          disabled={isSubmitting}
          autoFocus
          autoComplete="one-time-code"
          aria-label="Authenticator code"
          aria-invalid={Boolean(errorMessage)}
        >
          <InputOTPGroup className="w-full justify-between gap-2">
            {Array.from({ length: CODE_LENGTH }, (_, index) => (
              <InputOTPSlot
                key={index}
                index={index}
                aria-invalid={Boolean(errorMessage)}
                className="h-14 flex-1 rounded-2xl border bg-card font-heading text-xl font-bold tabular-nums first:rounded-2xl last:rounded-2xl"
              />
            ))}
          </InputOTPGroup>
        </InputOTP>
        {errorMessage && (
          <p role="alert" className="text-sm text-destructive">
            {errorMessage}
          </p>
        )}
        <p className="text-sm text-muted-foreground">Demo mode: use code {DEMO_MFA_CODE}.</p>
      </div>

      <Button type="submit" size="lg" disabled={code.length < CODE_LENGTH || isSubmitting}>
        {isSubmitting ? "Checking…" : "Verify and sign in"}
      </Button>
      <button
        type="button"
        onClick={onBack}
        className="text-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        Use a different account
      </button>
    </form>
  );
}
