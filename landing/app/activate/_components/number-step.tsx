"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";

import { formatAsLocalGhana, normalizeGhanaPhone } from "@/lib/utils/phone";
import { formatTagUid } from "@/lib/utils/mask-phone";
import type { MomoNetwork } from "@/models/linking";
import { networkForPhone, networkMismatch } from "@/lib/networks";

import { primaryButton, textInput } from "./styles";
import NetworkPicker from "./network-picker";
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
  const [network, setNetwork] = useState<MomoNetwork | null>(defaults?.network ?? null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [networkError, setNetworkError] = useState<string | null>(null);

  // functions
  const handlePhoneChange = (value: string) => {
    const formatted = formatAsLocalGhana(value);
    setPhone(formatted);
    setPhoneError(null);

    // The number decides the network, so pick it as soon as the prefix is typed.
    const detected = formatted.replace(/\D/g, "").length >= 3 ? networkForPhone(formatted) : null;
    if (detected) {
      setNetwork(detected);
      setNetworkError(null);
    } else {
      // Keep only an error that still applies to the number as it now reads.
      setNetworkError((current) => (current ? networkMismatch(formatted, network) : null));
    }
  };

  const handleNetworkChange = (value: MomoNetwork) => {
    setNetwork(value);
    setNetworkError(networkMismatch(phone, value));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = normalizeGhanaPhone(phone);

    const knownNetwork = result.isValid && networkForPhone(result.normalized) !== null;
    const mismatch = result.isValid ? networkMismatch(result.normalized, network) : null;

    setPhoneError(
      !result.isValid
        ? "Enter a valid Ghana mobile number, e.g. 024 123 4567."
        : !knownNetwork
          ? "That isn't an MTN, Telecel or AT number. Check the number."
          : null,
    );
    setNetworkError(network ? mismatch : "Choose your mobile money network.");

    if (result.isValid && knownNetwork && network && !mismatch) {
      onContinue({ phone_number: result.normalized.replace("+", ""), network });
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
        <input
          id="momo-number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="024 123 4567"
          value={phone}
          onChange={(event) => handlePhoneChange(event.target.value)}
          aria-invalid={Boolean(phoneError)}
          aria-describedby={phoneError ? "momo-number-error" : undefined}
          className={textInput}
        />
        {phoneError && (
          <p id="momo-number-error" role="alert" className="mt-2 text-sm text-state-danger">
            {phoneError}
          </p>
        )}
      </div>

      <div>
        <p id="network-label" className="mb-2 text-sm font-semibold text-black">
          Network
        </p>
        <NetworkPicker value={network} isInvalid={Boolean(networkError)} onChange={handleNetworkChange} />
        {networkError ? (
          <p role="alert" className="mt-2 text-sm text-state-danger">
            {networkError}
          </p>
        ) : (
          <p className="mt-2 text-sm text-neutral-500">We pick it from your number. It has to match the number&apos;s network.</p>
        )}
      </div>

      <button type="submit" className={primaryButton}>
        Continue
        <ArrowRight className="size-4" aria-hidden="true" />
      </button>
    </form>
  );
}
