"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { ArrowRight, Nfc, QrCode } from "lucide-react";

import { formatTagUid, formatTagUidInput } from "@/lib/utils/mask-phone";
import { formatAsTyped } from "@/lib/utils/format-as-typed";
import { canUseCamera, normaliseUid } from "@/lib/qr-reader";

import { primaryButton, secondaryButton, textInput } from "./styles";
import StepHeading from "./step-heading";
import { NfcScanner, QrScanner } from "./tag-scanner";

const noSubscribe = () => () => {};

// What this browser can scan with. Both are false while the page is drawn on the server.
function useScanSupport() {
  const hasCamera = useSyncExternalStore(noSubscribe, canUseCamera, () => false);
  const hasNfc = useSyncExternalStore(noSubscribe, () => Boolean(window.NDEFReader), () => false);
  return { hasCamera, hasNfc };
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
  const [scanner, setScanner] = useState<"qr" | "nfc" | null>(null);

  // hooks
  const { hasCamera, hasNfc } = useScanSupport();

  // functions
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const uid = normaliseUid(value);

    if (uid.length !== 14) {
      setError("Enter the 14-character ID printed on the packaging, e.g. 04A3 8CF2 1968 80.");
      return;
    }

    setError(null);
    onContinue(uid);
  };

  const handleScanned = (uid: string) => {
    setValue(uid);
    setError(null);
    setScanner(null);
    setIsEditing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8" noValidate>
      <StepHeading
        title="Let's link your card"
        description="Your M-Tap card or sticker pays from one mobile money number. It takes a few steps and a one-off GH₵ 1.00 linking fee."
      />

      {scanner === "qr" && <QrScanner onFound={handleScanned} onCancel={() => setScanner(null)} />}
      {scanner === "nfc" && <NfcScanner onFound={handleScanned} onCancel={() => setScanner(null)} />}

      {scanner === null && isEditing && (hasCamera || hasNfc) && (
        <div className="flex flex-col gap-3 sm:flex-row">
          {hasCamera && (
            <button type="button" onClick={() => setScanner("qr")} className={secondaryButton}>
              <QrCode className="size-5" aria-hidden="true" />
              Scan the QR code
            </button>
          )}
          {hasNfc && (
            <button type="button" onClick={() => setScanner("nfc")} className={secondaryButton}>
              <Nfc className="size-5" aria-hidden="true" />
              Tap card to phone
            </button>
          )}
        </div>
      )}

      {scanner !== null ? null : isEditing ? (
        <div>
          <label htmlFor="tag-id" className="mb-2 block text-sm font-semibold text-black">
            Card ID
          </label>
          <input
            id="tag-id"
            value={value}
            onChange={(event) => setValue(formatAsTyped(event.target, formatTagUidInput, /[0-9a-f]/i))}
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
              It&apos;s printed under the QR code on the packaging.
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-3xl border border-neutral-200 p-5">
          <p className="text-sm text-neutral-500">Card from your packaging</p>
          <p className="mt-1 font-mono text-2xl font-semibold tracking-wider text-black">{formatTagUid(value)}</p>
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="mt-3 text-sm font-semibold text-black underline-offset-4 hover:underline"
          >
            Not your card? Type the ID instead
          </button>
        </div>
      )}

      <button type="submit" className={primaryButton} hidden={scanner !== null}>
        Continue
        <ArrowRight className="size-4" aria-hidden="true" />
      </button>
    </form>
  );
}
