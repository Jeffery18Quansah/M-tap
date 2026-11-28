"use client";

import { Drawer, DrawerContent } from "@/components/ui/drawer";
import type { TokenModel } from "@/models/token";
import { useMediaQuery } from "@/hooks";

import CardDetails from "./card-details";

interface CardPanelInterface {
  token: TokenModel | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Desktop: slides in from the right. Phone: slides up from the bottom.
export default function CardPanel({ token, open, onOpenChange }: CardPanelInterface) {
  // hooks
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction={isDesktop ? "right" : "bottom"}>
      <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[92dvh] data-[vaul-drawer-direction=right]:w-full data-[vaul-drawer-direction=right]:sm:max-w-md">
        {/* Mounts on each open, so the panel always starts on the details view. */}
        {token && <CardDetails token={token} onClose={() => onOpenChange(false)} />}
      </DrawerContent>
    </Drawer>
  );
}
