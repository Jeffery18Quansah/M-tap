"use client";

import Image from "next/image";

import type { MomoNetwork } from "@/models/linking";
import { networks } from "@/lib/networks";

interface NetworkBadgeInterface {
  network: MomoNetwork | null;
  className?: string;
}

// The number's first digits decide the network, so it's shown, not asked for. Until it's known, the three
// accepted networks sit faded and overlapping; then only the detected one stays, with its name.
export default function NetworkBadge({ network, className = "" }: NetworkBadgeInterface) {
  const detected = networks.find((option) => option.value === network);

  if (!detected) {
    return (
      <span className={`flex items-center -space-x-1.5 opacity-50 ${className}`} aria-hidden="true">
        {networks.map((option) => (
          <span
            key={option.value}
            className={`flex size-6 items-center justify-center overflow-hidden rounded-full ring-2 ring-white ${option.tile}`}
          >
            <Image src={option.logo} alt="" width={20} height={20} className="size-4.5 object-contain" />
          </span>
        ))}
      </span>
    );
  }

  return (
    <span
      key={detected.value}
      className={`flex items-center gap-1.5 rounded-full bg-neutral-100 py-1 pr-2.5 pl-1 text-xs font-semibold text-black ${className}`}
    >
      <span className={`flex size-5.5 items-center justify-center overflow-hidden rounded-full ring-1 ring-black/5 ${detected.tile}`}>
        <Image src={detected.logo} alt="" width={20} height={20} className="size-4 object-contain" />
      </span>
      {detected.label}
    </span>
  );
}
