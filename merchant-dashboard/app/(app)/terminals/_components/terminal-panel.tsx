"use client";

import { Drawer, DrawerContent } from "@/components/ui/drawer";
import type { TerminalModel } from "@/models/terminal";
import { useMediaQuery } from "@/hooks";

import TerminalDetails from "./terminal-details";

interface TerminalPanelInterface {
  terminal: TerminalModel | null;
  now: number;
  paidTapsToday: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Same pattern as the wallet's card panel. Desktop: slides in from the right. Phone: slides up.
export default function TerminalPanel({ terminal, now, paidTapsToday, open, onOpenChange }: TerminalPanelInterface) {
  // hooks
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction={isDesktop ? "right" : "bottom"}>
      <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[92dvh] data-[vaul-drawer-direction=right]:w-full data-[vaul-drawer-direction=right]:sm:max-w-md">
        {/* Mounts on each open, so the panel always starts on the details view. */}
        {terminal && (
          <TerminalDetails
            terminal={terminal}
            now={now}
            paidTapsToday={paidTapsToday}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DrawerContent>
    </Drawer>
  );
}
