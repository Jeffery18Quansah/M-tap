"use client";

import { XIcon } from "@phosphor-icons/react";
import type { ComponentProps, ReactNode } from "react";

import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { useKeyboardInset, useMediaQuery } from "@/hooks";
import { cn } from "@/lib/utils";

interface ResponsiveSheetInterface {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  // false keeps it open until the content closes it (no swipe, outside click or Escape),
  // e.g. while a one-time secret is on screen.
  dismissible?: boolean;
}

// Every form that used to be a centred modal: a sheet that slides up from the bottom on phones,
// and a panel that slides in from the right on desktop.
export default function ResponsiveSheet({ open, onOpenChange, children, dismissible = true }: ResponsiveSheetInterface) {
  // hooks
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const keyboard = useKeyboardInset(open && !isDesktop);

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction={isDesktop ? "right" : "bottom"}
      dismissible={dismissible}
      // Vaul's own keyboard handling misreads iOS (it ignores the page pan), so the sheet
      // sat behind the keyboard; useKeyboardInset lifts it above the keyboard instead.
      repositionInputs={false}
    >
      <DrawerContent
        style={keyboard ? { bottom: keyboard.bottom, maxHeight: keyboard.visibleHeight - 8 } : undefined}
        className="data-[vaul-drawer-direction=bottom]:max-h-[92dvh] data-[vaul-drawer-direction=bottom]:rounded-t-[1.75rem] data-[vaul-drawer-direction=right]:w-full data-[vaul-drawer-direction=right]:sm:max-w-md">
        {dismissible && isDesktop && (
          <DrawerClose asChild>
            <Button variant="ghost" size="icon-sm" className="absolute top-5 right-5 z-10" aria-label="Close">
              <XIcon />
            </Button>
          </DrawerClose>
        )}
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6 lg:pt-8">
          {children}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

export function SheetHeader({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-1.5 pr-10 text-left", className)} {...props} />;
}

export function SheetTitle({ className, ...props }: ComponentProps<typeof DrawerTitle>) {
  return <DrawerTitle className={cn("font-heading text-xl font-bold text-foreground", className)} {...props} />;
}

export function SheetDescription({ className, ...props }: ComponentProps<typeof DrawerDescription>) {
  return <DrawerDescription className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

// Main action first, full width, at the bottom of the sheet. It sticks to the bottom
// while the content scrolls, so the buttons stay in reach above a phone keyboard.
export function SheetFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "sticky bottom-[calc(-1*max(1.25rem,env(safe-area-inset-bottom)))] z-10 -mx-5 mt-auto -mb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col gap-2 bg-popover px-5 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:-bottom-6 sm:-mx-6 sm:-mb-6 sm:px-6 sm:pb-6",
        className,
      )}
      {...props}
    />
  );
}
