"use client";

import Image from "next/image";

import type { MomoNetwork } from "@/models/linking";
import { networks } from "@/lib/networks";
import { cn } from "@/lib/utils";

interface NetworkBadgeInterface {
  network: MomoNetwork | null;
  className?: string;
}

// The number's first digits decide the network, so it's shown, not asked for. Until it's known, the three
// accepted networks sit faded and overlapping; then only the detected one stays, with its name.
export default function NetworkBadge({ network, className }: NetworkBadgeInterface) {
  const detected = networks.find((option) => option.value === network);

  if (!detected) {
    return (
      <span className={cn("flex items-center -space-x-1.5 opacity-50", className)} aria-hidden="true">
        {networks.map((option) => (
          <span
            key={option.value}
            className={cn("flex size-6 items-center justify-center overflow-hidden rounded-full ring-2 ring-card", option.tile)}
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
      className={cn(
        "flex items-center gap-1.5 rounded-full bg-muted py-1 pr-2.5 pl-1 text-xs font-semibold text-foreground animate-in fade-in zoom-in-95 duration-200",
        className,
      )}
    >
      <span className={cn("flex size-5.5 items-center justify-center overflow-hidden rounded-full", detected.tile)}>
        <Image src={detected.logo} alt="" width={20} height={20} className="size-4 object-contain" />
      </span>
      {detected.label}
    </span>
  );
}
