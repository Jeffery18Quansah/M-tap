"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { REGEXP_ONLY_DIGITS } from "input-otp";

import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";

import StepHeading from "./step-heading";

const RESEND_SECONDS = 60;
const CODE_LENGTH = 6;

interface OtpFormInterface {
  destination: string;
  isSubmitting: boolean;
  isResending: boolean;
  errorMessage?: string;
  hint?: ReactNode;
  // Replaces "We sent a 6-digit code to …" when someone else (e.g. Paystack) sends the code.
  description?: ReactNode;
  onSubmit: (code: string) => void;
  onResend: () => void;
}

export default function OtpForm({
  destination,
  isSubmitting,
  isResending,
  errorMessage,
  hint,
  description,
  onSubmit,
  onResend,
}: OtpFormInterface) {
  // state
  const [code, setCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [shownError, setShownError] = useState(errorMessage);

  // hooks
  const inputRef = useRef<HTMLInputElement>(null);

  // variables
  // When a new error arrives (e.g. wrong code), empty the boxes so the next code can be typed
  // straight away. Done during render, as React's docs recommend, instead of in an effect.
  if (errorMessage !== shownError) {
    setShownError(errorMessage);
    if (errorMessage) setCode("");
  }

  // effect
  // The input is disabled while a code is checked, which drops focus. Put it back after an
  // error so the person can type the next code without tapping the boxes again.
  useEffect(() => {
    if (errorMessage) inputRef.current?.focus();
  }, [errorMessage]);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);

    return () => clearTimeout(timer);
  }, [secondsLeft]);

  // functions
  const handleResend = () => {
    setCode("");
    setSecondsLeft(RESEND_SECONDS);
    onResend();
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (code.length === CODE_LENGTH) onSubmit(code);
      }}
      className="flex flex-col gap-7"
    >
      <StepHeading
        title="Enter the code"
        description={
          description ?? (
            <>
              We sent a 6-digit code to <span className="font-medium text-foreground tabular-nums">{destination}</span>
            </>
          )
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
          aria-label="Verification code"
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
        {hint}
      </div>

      <Button type="submit" size="lg" disabled={code.length < CODE_LENGTH || isSubmitting}>
        {isSubmitting ? "Checking…" : "Verify"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {secondsLeft > 0 ? (
          <>
            Resend code in <span className="tabular-nums">0:{String(secondsLeft).padStart(2, "0")}</span>
          </>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            disabled={isResending}
            className="font-medium text-foreground underline-offset-4 hover:underline disabled:opacity-50"
          >
            {isResending ? "Sending…" : "Resend code"}
          </button>
        )}
      </p>
    </form>
  );
}
