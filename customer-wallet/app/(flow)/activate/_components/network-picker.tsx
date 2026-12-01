"use client";

import Image from "next/image";

import type { MomoNetwork } from "@/models/linking";
import { networks } from "@/lib/networks";
import { cn } from "@/lib/utils";

interface NetworkPickerInterface {
  value: MomoNetwork | undefined;
  isInvalid: boolean;
  onChange: (network: MomoNetwork) => void;
}

// Three large radio options with each network's logo, so it's recognisable at a glance.
export default function NetworkPicker({ value, isInvalid, onChange }: NetworkPickerInterface) {
  return (
    <div role="radiogroup" aria-label="Mobile money network" aria-invalid={isInvalid} className="grid grid-cols-3 gap-2.5">
      {networks.map((network) => {
        const isSelected = value === network.value;

        return (
          <button
            key={network.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(network.value)}
            className={cn(
              "flex flex-col items-center gap-2.5 rounded-2xl border-2 bg-card px-2 py-4 transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
              isSelected ? "border-foreground" : "border-border hover:border-foreground/30",
            )}
          >
            <span className={cn("flex size-12 items-center justify-center overflow-hidden rounded-xl ring-1 ring-black/5", network.tile)}>
              <Image src={network.logo} alt="" width={40} height={40} className="size-9 object-contain" />
            </span>
            <span className="text-center text-xs font-semibold leading-tight">{network.label}</span>
          </button>
        );
      })}
    </div>
  );
}
