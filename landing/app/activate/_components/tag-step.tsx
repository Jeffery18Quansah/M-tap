"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";

import { formatTagUid } from "@/lib/utils/mask-phone";
import { DEMO_TAG_UID } from "@/lib/linking-mock";

import { primaryButton, textInput } from "./styles";
import StepHeading from "./step-heading";

// NTAG213 tags have a 7-byte ID: 14 letters and numbers (0-9, A-F).
function normaliseUid(value: string): string {
  return value.replace(/[^a-fA-F0-9]/g, "").toUpperCase();
}

interface TagStepInterface {
  // From ?uid= when the QR code on the packaging was scanned.
  uidFromQr: string | null;
  onContinue: (uid: string) => void;
}

export default function TagStep({ uidFromQr, onContinue }: TagStepInterface) {
  // state
  const [isEditing, setIsEditing] = useState(!uidFromQr);
  const [value, setValue] = useState(uidFromQr ?? "");
  const [error, setError] = useState<string | null>(null);

  // functions
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const uid = normaliseUid(value);

    if (uid.length !== 14) {
      setError("Enter the 14-character tag ID printed on the packaging, e.g. 04A3 8CF2 1968 80.");
      return;
    }

    setError(null);
    onContinue(uid);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8" noValidate>
      <StepHeading
        title="Let's link your tag"
        description="Your tag pays from one mobile money number. It takes a few steps and a one-off GH₵ 1.00 linking fee."
      />

      {isEditing ? (
        <div>
          <label htmlFor="tag-id" className="mb-2 block text-sm font-semibold text-black">
            Tag ID
          </label>
          <input
            id="tag-id"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            placeholder="04A3 8CF2 1968 80"
            aria-invalid={Boolean(error)}
            aria-describedby="tag-id-help"
            className={`${textInput} font-mono tracking-wider uppercase`}
          />
          {error ? (
            <p id="tag-id-help" role="alert" className="mt-2 text-sm text-state-danger">
              {error}
            </p>
          ) : (
            <p id="tag-id-help" className="mt-2 text-sm text-neutral-500">
              It&apos;s printed under the QR code on the packaging.{" "}
              <button
                type="button"
                onClick={() => setValue(formatTagUid(DEMO_TAG_UID))}
                className="font-semibold text-black underline-offset-4 hover:underline"
              >
                Use the demo tag
              </button>
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-3xl border border-neutral-200 p-5">
          <p className="text-sm text-neutral-500">Tag from your packaging</p>
          <p className="mt-1 font-mono text-2xl font-semibold tracking-wider text-black">{formatTagUid(value)}</p>
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="mt-3 text-sm font-semibold text-black underline-offset-4 hover:underline"
          >
            Not your tag? Type the ID instead
          </button>
        </div>
      )}

      <button type="submit" className={primaryButton}>
        Continue
        <ArrowRight className="size-4" aria-hidden="true" />
      </button>
    </form>
  );
}
