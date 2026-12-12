"use client";

import { LinkBreakIcon, ProhibitIcon, SnowflakeIcon, SunIcon, XIcon } from "@phosphor-icons/react";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";

import { DrawerClose, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { useRevokeToken, useSetTokenFrozen, useUnlinkToken } from "@/hooks";
import { maskUid, tokenTypeLabels } from "@/lib/token";
import StepTransition from "@/components/step-transition";
import { getTokenLook } from "@/components/token-card";
import StatusText from "@/components/status-text";
import { Button } from "@/components/ui/button";
import type { TokenModel } from "@/models/token";
import { getErrorMessage } from "@/lib/api-error";
import { tokenStatusDisplay } from "@/lib/status";
import { formatDate } from "@/lib/dates";
import { routes } from "@/routes";
import { cn } from "@/lib/utils";

interface CardDetailsInterface {
  token: TokenModel;
  onClose: () => void;
}

export default function CardDetails({ token, onClose }: CardDetailsInterface) {
  // state
  // Revoking and unlinking both ask first, on their own screen.
  const [confirming, setConfirming] = useState<"revoke" | "unlink" | null>(null);

  // hooks
  const setFrozen = useSetTokenFrozen();
  const revoke = useRevokeToken();
  const unlink = useUnlinkToken();

  // variables
  const look = getTokenLook(token);
  const typeLabel = tokenTypeLabels[token.token_type];
  const isFrozen = token.status === "FROZEN";
  const canFreeze = token.status === "ACTIVE" || isFrozen;

  // functions
  const handleFreezeToggle = () => {
    setFrozen.mutate(
      { tag_uid: token.tag_uid, frozen: !isFrozen },
      {
        onSuccess: () => toast.success(isFrozen ? `${typeLabel} unfrozen` : `${typeLabel} frozen`),
        onError: (error) => toast.error(getErrorMessage(error, "That didn't work. Please try again.")),
      },
    );
  };

  const handleRevoke = () => {
    revoke.mutate(
      { tag_uid: token.tag_uid, reason: "Customer revoked from wallet" },
      {
        onSuccess: () => {
          toast.success(`${typeLabel} revoked`);
          onClose();
        },
      },
    );
  };

  const handleUnlink = () => {
    unlink.mutate(token.tag_uid, {
      onSuccess: () => {
        toast.success(`${typeLabel} unlinked from your number`);
        onClose();
      },
    });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4 sm:p-5">
      <div className={cn("relative flex h-48 shrink-0 items-end justify-center overflow-hidden rounded-[1.75rem]", look.background)}>
        <Image
          src={look.illustration}
          alt=""
          width={320}
          height={240}
          className={cn("w-64", look.isMuted && "opacity-40 grayscale")}
        />
        <DrawerClose asChild>
          <Button variant="secondary" size="icon" className="absolute top-3 right-3 rounded-full" aria-label="Close">
            <XIcon size={18} />
          </Button>
        </DrawerClose>
      </div>

      <StepTransition stepKey={confirming ?? "details"}>
        {confirming === "unlink" ? (
          <div className="flex flex-col gap-6 pt-6">
            <div>
              <DrawerTitle className="font-heading text-2xl font-bold">
                Unlink this {typeLabel.toLowerCase()} from your number?
              </DrawerTitle>
              <DrawerDescription className="mt-2">
                It stops paying from your number straight away, so you can give it to someone else. Your past
                payments stay in your history. Someone new who links it pays the GH₵ 1.00 linking fee.
              </DrawerDescription>
            </div>
            {unlink.error && (
              <p role="alert" className="text-sm text-destructive">
                {getErrorMessage(unlink.error, "We couldn't unlink it. Please try again.")}
              </p>
            )}
            <div className="flex flex-col gap-2">
              <Button size="lg" onClick={handleUnlink} disabled={unlink.isPending}>
                {unlink.isPending ? "Unlinking…" : "Unlink from my number"}
              </Button>
              <Button size="lg" variant="ghost" onClick={() => setConfirming(null)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : confirming === "revoke" ? (
          <div className="flex flex-col gap-6 pt-6">
            <div>
              <DrawerTitle className="font-heading text-2xl font-bold">Revoke this {typeLabel.toLowerCase()}?</DrawerTitle>
              <DrawerDescription className="mt-2">
                It stops working straight away and can&apos;t be turned back on. If you might find it, freeze it
                instead. Giving it to someone? Unlink it instead.
              </DrawerDescription>
            </div>
            {revoke.error && (
              <p role="alert" className="text-sm text-destructive">
                {getErrorMessage(revoke.error, "We couldn't revoke it. Please try again.")}
              </p>
            )}
            <div className="flex flex-col gap-2">
              <Button
                size="lg"
                onClick={handleRevoke}
                disabled={revoke.isPending}
                className="bg-destructive text-white hover:bg-destructive/90"
              >
                {revoke.isPending ? "Revoking…" : "Revoke permanently"}
              </Button>
              <Button size="lg" variant="ghost" onClick={() => setConfirming(null)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6 pt-6">
            <div>
              <DrawerTitle className="font-heading text-2xl font-bold">{typeLabel}</DrawerTitle>
              <DrawerDescription className="tabular-nums">{maskUid(token.tag_uid)}</DrawerDescription>
            </div>

            <dl className="divide-y rounded-3xl border bg-card px-5 text-sm">
              <div className="flex justify-between py-4">
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <StatusText status={tokenStatusDisplay[token.status]} />
                </dd>
              </div>
              <div className="flex justify-between py-4">
                <dt className="text-muted-foreground">Type</dt>
                <dd className="font-medium">{typeLabel}</dd>
              </div>
              <div className="flex justify-between py-4">
                <dt className="text-muted-foreground">Activated</dt>
                <dd className="font-medium">{token.activated_at ? formatDate(token.activated_at) : "Not yet"}</dd>
              </div>
            </dl>

            {isFrozen && (
              <p className="text-sm text-muted-foreground">It can&apos;t be used to pay until you unfreeze it.</p>
            )}
            {token.status === "REVOKED" && (
              <p className="text-sm text-muted-foreground">
                This {typeLabel.toLowerCase()} is permanently disabled and can&apos;t be used again.
              </p>
            )}

            <div className="flex flex-col gap-2">
              {token.status === "PENDING_ACTIVATION" && (
                <Button asChild size="lg">
                  <Link href={`${routes.activate}?uid=${token.tag_uid}`}>Finish activation</Link>
                </Button>
              )}

              {canFreeze && (
                <>
                  <Button
                    size="lg"
                    variant={isFrozen ? "default" : "outline"}
                    onClick={handleFreezeToggle}
                    disabled={setFrozen.isPending}
                  >
                    {isFrozen ? <SunIcon data-icon="inline-start" /> : <SnowflakeIcon data-icon="inline-start" />}
                    {isFrozen ? "Unfreeze" : "Freeze"}
                  </Button>
                  <Button size="lg" variant="outline" onClick={() => setConfirming("unlink")}>
                    <LinkBreakIcon data-icon="inline-start" />
                    Unlink from my number
                  </Button>
                  <Button
                    size="lg"
                    variant="ghost"
                    onClick={() => setConfirming("revoke")}
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <ProhibitIcon data-icon="inline-start" />
                    Revoke
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </StepTransition>
    </div>
  );
}
