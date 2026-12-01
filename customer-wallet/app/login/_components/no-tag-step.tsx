"use client";

import { StickerIcon } from "@phosphor-icons/react";
import Link from "next/link";

import StepHeading from "@/components/step-heading";
import { Button } from "@/components/ui/button";
import { maskPhone } from "@/lib/phone";
import { routes } from "@/routes";

interface NoTagStepInterface {
  phone: string;
  onChangeNumber: () => void;
}

// The wallet is only for customers with a linked tag, so a new number goes to linking first.
export default function NoTagStep({ phone, onChangeNumber }: NoTagStepInterface) {
  return (
    <div className="flex flex-col gap-7">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
        <StickerIcon size={28} weight="duotone" aria-hidden="true" />
      </span>
      <StepHeading
        title="No tag linked yet"
        description={
          <>
            <span className="font-medium text-foreground tabular-nums">{maskPhone(phone)}</span> doesn&apos;t have an
            M-Tap tag yet. Link your tag first, and you&apos;ll be signed in as soon as it&apos;s done.
          </>
        }
      />
      <div className="flex flex-col gap-2">
        <Button asChild size="lg">
          <Link href={routes.activate}>Link my tag</Link>
        </Button>
        <Button size="lg" variant="ghost" onClick={onChangeNumber}>
          Use a different number
        </Button>
      </div>
    </div>
  );
}
