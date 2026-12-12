"use client";

import {
  CaretRightIcon,
  LinkBreakIcon,
  ProhibitIcon,
  SnowflakeIcon,
  SunIcon,
  XIcon,
  type Icon,
} from "@phosphor-icons/react";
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

type Confirming = "freeze" | "unlink" | "revoke";

interface CardDetailsInterface {
  token: TokenModel;
  onClose: () => void;
}

export default function CardDetails({ token, onClose }: CardDetailsInterface) {
  // state
  // Freezing, unlinking and revoking each ask first, on their own screen.
  const [confirming, setConfirming] = useState<Confirming | null>(null);

  // hooks
  const setFrozen = useSetTokenFrozen();
  const revoke = useRevokeToken();
  const unlink = useUnlinkToken();

  // variables
  const look = getTokenLook(token);
  const typeLabel = tokenTypeLabels[token.token_type];
  const noun = typeLabel.toLowerCase();
  const isActive = token.status === "ACTIVE";
  const isFrozen = token.status === "FROZEN";
  const canManage = isActive || isFrozen;

  // functions
  const startConfirm = (next: Confirming) => {
    setFrozen.reset();
    unlink.reset();
    revoke.reset();
    setConfirming(next);
  };

  const handleFreeze = () => {
    setFrozen.mutate(
      { tag_uid: token.tag_uid, frozen: true },
      {
        onSuccess: () => {
          toast.success(`${typeLabel} frozen`);
          setConfirming(null);
        },
      },
    );
  };

  // Unfreezing only turns payments back on, so it doesn't ask first.
  const handleUnfreeze = () => {
    setFrozen.mutate(
      { tag_uid: token.tag_uid, frozen: false },
      {
        onSuccess: () => toast.success(`${typeLabel} unfrozen. It can pay again.`),
        onError: (error) => toast.error(getErrorMessage(error, "We couldn't unfreeze it. Please try again.")),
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
          className={cn("w-64 transition-[filter,opacity] duration-300", (look.isMuted || isFrozen) && "opacity-50 grayscale")}
        />
        {isFrozen && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1.5 text-xs font-semibold text-info backdrop-blur">
            <SnowflakeIcon size={14} weight="bold" aria-hidden="true" />
            Frozen
          </span>
        )}
        <DrawerClose asChild>
          <Button variant="secondary" size="icon" className="absolute top-3 right-3 rounded-full" aria-label="Close">
            <XIcon size={18} />
          </Button>
        </DrawerClose>
      </div>

      <StepTransition stepKey={confirming ?? "details"}>
        {confirming === "freeze" ? (
          <ConfirmScreen
            icon={SnowflakeIcon}
            tone="info"
            title={`Freeze this ${noun}?`}
            description="It stops paying straight away, so nobody can tap with it. Nothing else changes: unfreeze it here whenever you're ready to pay again."
            confirmLabel={setFrozen.isPending ? "Freezing…" : `Freeze ${noun}`}
            isPending={setFrozen.isPending}
            error={setFrozen.error ? getErrorMessage(setFrozen.error, "We couldn't freeze it. Please try again.") : null}
            onConfirm={handleFreeze}
            onCancel={() => setConfirming(null)}
          />
        ) : confirming === "unlink" ? (
          <ConfirmScreen
            icon={LinkBreakIcon}
            tone="neutral"
            title={`Unlink this ${noun} from your number?`}
            description="It stops paying from your number straight away, so you can give it to someone else. Your past payments stay in your history. Someone new who links it pays the GH₵ 1.00 linking fee."
            confirmLabel={unlink.isPending ? "Unlinking…" : "Unlink from my number"}
            isPending={unlink.isPending}
            error={unlink.error ? getErrorMessage(unlink.error, "We couldn't unlink it. Please try again.") : null}
            onConfirm={handleUnlink}
            onCancel={() => setConfirming(null)}
          />
        ) : confirming === "revoke" ? (
          <ConfirmScreen
            icon={ProhibitIcon}
            tone="danger"
            title={`Revoke this ${noun}?`}
            description="It stops working straight away and can't be turned back on. If you might find it, freeze it instead. Giving it to someone? Unlink it instead."
            confirmLabel={revoke.isPending ? "Revoking…" : "Revoke permanently"}
            isPending={revoke.isPending}
            error={revoke.error ? getErrorMessage(revoke.error, "We couldn't revoke it. Please try again.") : null}
            onConfirm={handleRevoke}
            onCancel={() => setConfirming(null)}
          />
        ) : (
          <div className="flex flex-col gap-5 pt-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <DrawerTitle className="font-heading text-2xl font-bold">{typeLabel}</DrawerTitle>
                <DrawerDescription className="tabular-nums">{maskUid(token.tag_uid)}</DrawerDescription>
              </div>
              <StatusText status={tokenStatusDisplay[token.status]} className="pt-1.5" />
            </div>

            {isFrozen && (
              <div className="flex flex-col gap-4 rounded-3xl bg-info-soft p-5">
                <div className="flex gap-3">
                  <SnowflakeIcon size={22} weight="duotone" className="mt-0.5 shrink-0 text-info" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">This {noun} is frozen</p>
                    <p className="text-sm text-muted-foreground">It can&apos;t pay until you unfreeze it.</p>
                  </div>
                </div>
                <Button size="lg" onClick={handleUnfreeze} disabled={setFrozen.isPending}>
                  <SunIcon data-icon="inline-start" />
                  {setFrozen.isPending ? "Unfreezing…" : `Unfreeze ${noun}`}
                </Button>
              </div>
            )}

            {token.status === "REVOKED" && (
              <p className="rounded-3xl bg-muted p-5 text-sm text-muted-foreground">
                This {noun} is permanently disabled and can&apos;t be used again.
              </p>
            )}

            {token.status === "PENDING_ACTIVATION" && (
              <Button asChild size="lg">
                <Link href={`${routes.activate}?uid=${token.tag_uid}`}>Finish activation</Link>
              </Button>
            )}

            <dl className="divide-y rounded-3xl border bg-card px-5 text-sm">
              <div className="flex justify-between py-4">
                <dt className="text-muted-foreground">Type</dt>
                <dd className="font-medium">{typeLabel}</dd>
              </div>
              <div className="flex justify-between py-4">
                <dt className="text-muted-foreground">Activated</dt>
                <dd className="font-medium">{token.activated_at ? formatDate(token.activated_at) : "Not yet"}</dd>
              </div>
            </dl>

            {canManage && (
              <section aria-labelledby="card-manage" className="flex flex-col gap-2">
                <h3 id="card-manage" className="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Manage
                </h3>
                <ul className="divide-y overflow-hidden rounded-3xl border bg-card">
                  {isActive && (
                    <ActionRow
                      icon={SnowflakeIcon}
                      tone="info"
                      title={`Freeze ${noun}`}
                      hint="Misplaced it? Stop payments until you find it."
                      onClick={() => startConfirm("freeze")}
                    />
                  )}
                  <ActionRow
                    icon={LinkBreakIcon}
                    tone="neutral"
                    title="Unlink from my number"
                    hint="Give it to someone else to link."
                    onClick={() => startConfirm("unlink")}
                  />
                  <ActionRow
                    icon={ProhibitIcon}
                    tone="danger"
                    title={`Revoke ${noun}`}
                    hint="Lost for good or stolen. Can't be undone."
                    onClick={() => startConfirm("revoke")}
                  />
                </ul>
              </section>
            )}
          </div>
        )}
      </StepTransition>
    </div>
  );
}

type Tone = "info" | "neutral" | "danger";

const toneChip: Record<Tone, string> = {
  info: "bg-info-soft text-info",
  neutral: "bg-muted text-foreground",
  danger: "bg-destructive/10 text-destructive",
};

interface ActionRowInterface {
  icon: Icon;
  tone: Tone;
  title: string;
  hint: string;
  onClick: () => void;
}

function ActionRow({ icon: RowIcon, tone, title, hint, onClick }: ActionRowInterface) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center gap-4 px-4 py-3.5 text-left transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none"
      >
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", toneChip[tone])}>
          <RowIcon size={20} weight="duotone" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className={cn("block font-medium", tone === "danger" && "text-destructive")}>{title}</span>
          <span className="block text-sm text-muted-foreground">{hint}</span>
        </span>
        <CaretRightIcon size={16} className="shrink-0 text-muted-foreground" aria-hidden="true" />
      </button>
    </li>
  );
}

interface ConfirmScreenInterface {
  icon: Icon;
  tone: Tone;
  title: string;
  description: string;
  confirmLabel: string;
  isPending: boolean;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmScreen({
  icon: ScreenIcon,
  tone,
  title,
  description,
  confirmLabel,
  isPending,
  error,
  onConfirm,
  onCancel,
}: ConfirmScreenInterface) {
  return (
    <div className="flex flex-col gap-6 pt-6">
      <div className="flex flex-col gap-4">
        <span className={cn("flex size-12 items-center justify-center rounded-full", toneChip[tone])}>
          <ScreenIcon size={24} weight="duotone" aria-hidden="true" />
        </span>
        <div>
          <DrawerTitle className="font-heading text-2xl font-bold">{title}</DrawerTitle>
          <DrawerDescription className="mt-2">{description}</DrawerDescription>
        </div>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-col gap-2">
        <Button
          size="lg"
          onClick={onConfirm}
          disabled={isPending}
          className={cn(tone === "danger" && "bg-destructive text-white hover:bg-destructive/90")}
        >
          {confirmLabel}
        </Button>
        <Button size="lg" variant="ghost" onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
