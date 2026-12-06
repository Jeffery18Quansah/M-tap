"use client";

import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";

import ReasonDialog from "@/components/reason-dialog";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { useRevealGhanaCard } from "@/hooks";
import type { MerchantModel } from "@/models/merchant";

// How long the full number stays on screen before it's hidden again.
const SHOW_FOR_MS = 60_000;

interface GhanaCardRowInterface {
  merchant: MerchantModel;
  maskedNumber: string;
}

// The Ghana Card number, masked. Staff checking an owner's identity can show the full number:
// they give a reason, the backend records the view in the audit log, and it hides again after a minute.
// Mount it with key={merchant.id} so switching merchants never shows the last one's number.
export default function GhanaCardRow({ merchant, maskedNumber }: GhanaCardRowInterface) {
  // state
  const [isAsking, setIsAsking] = useState(false);
  const [fullNumber, setFullNumber] = useState<string | null>(null);

  // hooks
  const reveal = useRevealGhanaCard();

  // effect
  useEffect(() => {
    if (!fullNumber) return;
    const timer = window.setTimeout(() => setFullNumber(null), SHOW_FOR_MS);
    return () => window.clearTimeout(timer);
  }, [fullNumber]);

  // functions
  const handleOpenChange = (open: boolean) => {
    setIsAsking(open);
    if (!open) reveal.reset();
  };

  const handleReveal = (reason: string) => {
    reveal.mutate(
      { merchant_id: merchant.id, reason },
      {
        onSuccess: (number) => {
          setFullNumber(number);
          setIsAsking(false);
          reveal.reset();
        },
      },
    );
  };

  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <dt className="text-muted-foreground">Ghana Card</dt>
      <dd className="flex items-center gap-2">
        <span className="font-mono font-medium">{fullNumber ?? maskedNumber}</span>
        <Button
          variant="ghost"
          size="icon-sm"
          className="rounded-full"
          aria-label={fullNumber ? "Hide full Ghana Card number" : "Show full Ghana Card number"}
          onClick={() => (fullNumber ? setFullNumber(null) : setIsAsking(true))}
        >
          {fullNumber ? <EyeSlashIcon size={16} /> : <EyeIcon size={16} />}
        </Button>
      </dd>

      <ReasonDialog
        open={isAsking}
        onOpenChange={handleOpenChange}
        title="Show the full Ghana Card number?"
        description={`Only to check ${merchant.business_name}'s owner is who they say they are. Your name and reason go in the audit log. Don't copy it anywhere else.`}
        confirmLabel="Show number"
        isPending={reveal.isPending}
        errorMessage={reveal.error ? getErrorMessage(reveal.error, "We couldn't show the number.") : undefined}
        onConfirm={handleReveal}
      />
    </div>
  );
}
