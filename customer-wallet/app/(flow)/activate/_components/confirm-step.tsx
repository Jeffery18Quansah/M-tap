"use client";

import StepHeading from "@/components/step-heading";
import { Button } from "@/components/ui/button";
import { maskPhone } from "@/lib/phone";
import { maskUid } from "@/lib/token";

interface ConfirmStepInterface {
  uid: string;
  phone: string;
  isSending: boolean;
  errorMessage?: string;
  onSend: () => void;
}

export default function ConfirmStep({ uid, phone, isSending, errorMessage, onSend }: ConfirmStepInterface) {
  return (
    <div className="flex flex-col gap-7">
      <StepHeading
        title="Link this card"
        description="We'll text you a code to confirm it's your mobile money number."
      />

      <dl className="divide-y rounded-3xl border bg-card px-5 text-sm">
        <div className="flex items-center justify-between py-4">
          <dt className="text-muted-foreground">Card</dt>
          <dd className="font-semibold tabular-nums">{maskUid(uid)}</dd>
        </div>
        <div className="flex items-center justify-between py-4">
          <dt className="text-muted-foreground">Code goes to</dt>
          <dd className="font-semibold tabular-nums">{maskPhone(phone)}</dd>
        </div>
      </dl>

      {errorMessage && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <Button size="lg" onClick={onSend} disabled={isSending}>
        {isSending ? "Sending code…" : "Send code"}
      </Button>
    </div>
  );
}
