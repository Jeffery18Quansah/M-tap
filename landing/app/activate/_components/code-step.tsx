"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { maskLocalPhone } from "@/lib/utils/mask-phone";
import { DEMO_PAYSTACK_CODE } from "@/lib/linking-mock";
import { LINKING_FEE_TEXT } from "@/lib/networks";

import { ghostButton, primaryButton, textInput } from "./styles";
import StepHeading from "./step-heading";

const CODE_LENGTH = 6;
const RESEND_SECONDS = 60;

interface CodeStepInterface {
  phone_number: string;
  isSubmitting: boolean;
  isResending: boolean;
  errorMessage: string | null;
  onSubmit: (code: string) => void;
  onResend: () => void;
}

export default function CodeStep({ phone_number, isSubmitting, isResending, errorMessage, onSubmit, onResend }: CodeStepInterface) {
  // state
  const [code, setCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [shownError, setShownError] = useState(errorMessage);

  // hooks
  const inputRef = useRef<HTMLInputElement>(null);

  // variables
  // A new error (wrong code) empties the box so the next code can be typed straight away.
  if (errorMessage !== shownError) {
    setShownError(errorMessage);
    if (errorMessage) setCode("");
  }

  // effect
  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);

    return () => clearTimeout(timer);
  }, [secondsLeft]);

  // The box is disabled while a code is checked, which drops focus; put it back afterwards.
  useEffect(() => {
    if (!isSubmitting) inputRef.current?.focus();
  }, [isSubmitting]);

  // functions
  const handleChange = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, CODE_LENGTH);
    setCode(digits);
    if (digits.length === CODE_LENGTH) onSubmit(digits);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (code.length === CODE_LENGTH) onSubmit(code);
  };

  const handleResend = () => {
    setSecondsLeft(RESEND_SECONDS);
    onResend();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8" noValidate>
      <StepHeading
        title="Enter Paystack's code"
        description={
          <>
            Paystack sent a 6-digit code to{" "}
            <span className="font-semibold text-black tabular-nums">{maskLocalPhone(phone_number)}</span>.
            Entering it sends the {LINKING_FEE_TEXT} prompt to your phone.
          </>
        }
      />

      <div>
        <label htmlFor="paystack-code" className="mb-2 block text-sm font-semibold text-black">
          Code from Paystack
        </label>
        <input
          ref={inputRef}
          id="paystack-code"
          value={code}
          onChange={(event) => handleChange(event.target.value)}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          maxLength={CODE_LENGTH}
          disabled={isSubmitting}
          placeholder="••••••"
          aria-invalid={Boolean(errorMessage)}
          className={`${textInput} text-center font-mono text-2xl tracking-[0.5em]`}
        />
        {errorMessage ? (
          <p role="alert" className="mt-2 text-sm text-state-danger">
            {errorMessage}
          </p>
        ) : (
          <p className="mt-2 text-sm text-neutral-500">
            Demo mode: no SMS is sent. Use {DEMO_PAYSTACK_CODE}. Try 000000 (declined), 111111 (low balance) or 999999
            (no answer).
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <button type="submit" disabled={code.length < CODE_LENGTH || isSubmitting} className={primaryButton}>
          {isSubmitting ? "Checking…" : "Continue"}
        </button>
        {secondsLeft > 0 ? (
          <p className="py-3 text-center text-sm text-neutral-500">
            Send a new code in <span className="tabular-nums">0:{String(secondsLeft).padStart(2, "0")}</span>
          </p>
        ) : (
          <button type="button" onClick={handleResend} disabled={isResending} className={ghostButton}>
            {isResending ? "Sending…" : "Send a new code"}
          </button>
        )}
      </div>
    </form>
  );
}
