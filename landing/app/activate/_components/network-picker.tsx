"use client";

import Image from "next/image";

import type { MomoNetwork } from "@/models/linking";
import { networks } from "@/lib/networks";

interface NetworkPickerInterface {
  value: MomoNetwork | null;
  isInvalid: boolean;
  onChange: (network: MomoNetwork) => void;
}

// Three large radio options with each network's logo, so it's recognisable at a glance.
export default function NetworkPicker({ value, isInvalid, onChange }: NetworkPickerInterface) {
  return (
    <div role="radiogroup" aria-labelledby="network-label" aria-invalid={isInvalid} className="grid grid-cols-3 gap-2.5">
      {networks.map((network) => {
        const isSelected = value === network.value;

        return (
          <button
            key={network.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(network.value)}
            className={`flex flex-col items-center gap-2.5 rounded-2xl border-2 bg-white px-2 py-4 transition-colors focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none ${
              isSelected ? "border-black" : isInvalid ? "border-state-danger/50" : "border-neutral-200 hover:border-neutral-400"
            }`}
          >
            <span className={`flex size-12 items-center justify-center overflow-hidden rounded-xl ring-1 ring-black/5 ${network.tile}`}>
              <Image src={network.logo} alt="" width={40} height={40} className="size-9 object-contain" />
            </span>
            <span className="text-center text-xs leading-tight font-semibold text-black">{network.label}</span>
          </button>
        );
      })}
    </div>
  );
}
