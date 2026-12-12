"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";

import { formatAsLocalGhana, normalizeGhanaPhone } from "@/lib/utils/phone";
import { formatTagUid } from "@/lib/utils/mask-phone";
import { formatAsTyped } from "@/lib/utils/format-as-typed";
import type { MomoNetwork } from "@/models/linking";
import { networkForPhone } from "@/lib/networks";

import { primaryButton, textInput } from "./styles";
import NetworkBadge from "./network-badge";
import StepHeading from "./step-heading";

export interface LinkDetails {
  // 233XXXXXXXXX, the format the backend uses.
  phone_number: string;
  network: MomoNetwork;
}

interface NumberStepInterface {
  uid: string;
  defaults: LinkDetails | null;
  onContinue: (details: LinkDetails) => void;
}

function toLocal(phone_number: string): string {
  return formatAsLocalGhana(`0${phone_number.slice(3)}`);
}

export default function NumberStep({ uid, defaults, onContinue }: NumberStepInterface) {
  // state
  const [phone, setPhone] = useState(defaults ? toLocal(defaults.phone_number) : "");
  const [phoneError, setPhoneError] = useState<string | null>(null);

  // variables
  // The number's prefix decides the network; the backend refuses any other.
  const network = phone.replace(/\D/g, "").length >= 3 ? networkForPhone(phone) : null;

  // functions
  const handlePhoneChange = (input: HTMLInputElement) => {
    setPhone(formatAsTyped(input, formatAsLocalGhana, /\d/));
    setPhoneError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = normalizeGhanaPhone(phone);

    const detected = result.isValid ? networkForPhone(result.normalized) : null;

    setPhoneError(
      !result.isValid
        ? "Enter a valid Ghana mobile number, e.g. 024 123 4567."
        : !detected
          ? "That isn't an MTN, Telecel or AT number. Check the number."
          : null,
    );
    if (result.isValid && detected) {
      onContinue({ phone_number: result.normalized.replace("+", ""), network: detected });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8" noValidate>
      <StepHeading
        title="Which number pays?"
        description={
          <>
            Tag <span className="font-mono font-semibold text-black">{formatTagUid(uid)}</span> will pay from this
            mobile money number. One card, one number.
          </>
        }
      />

      <div>
        <label htmlFor="momo-number" className="mb-2 block text-sm font-semibold text-black">
          Mobile money number
        </label>
        <div className="relative">
          <input
            id="momo-number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="024 123 4567"
            value={phone}
            onChange={(event) => handlePhoneChange(event.target)}
            aria-invalid={Boolean(phoneError)}
            aria-describedby="momo-number-help"
            className={`${textInput} pr-36`}
          />
          <NetworkBadge network={network} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2" />
        </div>
        {phoneError ? (
          <p id="momo-number-help" role="alert" className="mt-2 text-sm text-state-danger">
            {phoneError}
          </p>
        ) : (
          <p id="momo-number-help" className="mt-2 text-sm text-neutral-500">
            We&apos;ll charge the network your number is on.
          </p>
        )}
      </div>

      <button type="submit" className={primaryButton}>
        Continue
        <ArrowRight className="size-4" aria-hidden="true" />
      </button>
    </form>
  );
}
