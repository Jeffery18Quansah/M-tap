"use client";

import { useSyncExternalStore } from "react";
import { ArrowLeftIcon } from "@phosphor-icons/react";

import { defaultCameFrom, parsePlace, readCameFrom } from "@/lib/came-from";
import { cn } from "@/lib/utils";

const noSubscribe = () => () => {};

interface BackLinkInterface {
  className?: string;
}

// "Back to …": returns to the M-Tap website, or to the M-Tap app that sent you here.
export default function BackLink({ className }: BackLinkInterface) {
  const place = parsePlace(useSyncExternalStore(noSubscribe, readCameFrom, () => defaultCameFrom));

  return (
    <a
      href={place.href}
      className={cn(
        "inline-flex items-center gap-2 rounded-lg text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className,
      )}
    >
      <ArrowLeftIcon size={16} aria-hidden="true" />
      Back to {place.label}
    </a>
  );
}
