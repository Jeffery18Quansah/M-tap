"use client";

import { ClipboardTextIcon, StorefrontIcon, XIcon } from "@phosphor-icons/react";
import Link from "next/link";

import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import type { MerchantModel } from "@/models/merchant";
import { merchantStatusDisplay } from "@/lib/status";
import StatusText from "@/components/status-text";
import { Button } from "@/components/ui/button";
import { formatLocalPhone } from "@/lib/phone";
import { formatDate } from "@/lib/dates";
import { businessCategoryLabel } from "@/lib/business";
import { useMediaQuery } from "@/hooks";
import { cn } from "@/lib/utils";
import { routes } from "@/routes";

import { statusActions, type StatusAction } from "./status-actions";

interface MerchantPanelInterface {
  merchant: MerchantModel | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChangeStatus: (merchant: MerchantModel, action: StatusAction) => void;
}

// Same panel pattern as the other apps. Desktop: slides in from the right. Phone: slides up.
export default function MerchantPanel({ merchant, open, onOpenChange, onChangeStatus }: MerchantPanelInterface) {
  // hooks
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  // variables
  const actions = merchant ? statusActions[merchant.status] : [];

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction={isDesktop ? "right" : "bottom"}>
      <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[92dvh] data-[vaul-drawer-direction=right]:w-full data-[vaul-drawer-direction=right]:sm:max-w-md">
        {merchant && (
          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4 sm:p-5">
            <div className="relative flex items-center gap-4 rounded-[1.75rem] bg-accent p-5">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <StorefrontIcon size={26} weight="duotone" aria-hidden="true" />
              </span>
              <div className="min-w-0 pr-10">
                <DrawerTitle className="font-heading text-2xl font-bold tracking-tight">{merchant.business_name}</DrawerTitle>
                <DrawerDescription className="font-mono text-xs text-accent-foreground/70">
                  {merchant.merchant_code}
                </DrawerDescription>
              </div>
              <DrawerClose asChild>
                <Button variant="secondary" size="icon" className="absolute top-3 right-3 rounded-full" aria-label="Close">
                  <XIcon size={18} />
                </Button>
              </DrawerClose>
            </div>

            <dl className="divide-y rounded-3xl border bg-card px-5 text-sm">
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <StatusText status={merchantStatusDisplay[merchant.status]} />
                </dd>
              </div>
              {merchant.owner_name && (
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-muted-foreground">Owner</dt>
                  <dd className="min-w-0 text-right font-medium">
                    <span className="block truncate">{merchant.owner_name}</span>
                    {merchant.owner_email && (
                      <span className="block truncate text-xs text-muted-foreground">{merchant.owner_email}</span>
                    )}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">Contact number</dt>
                <dd className="font-medium tabular-nums">{formatLocalPhone(merchant.settlement_msisdn)}</dd>
              </div>
              {merchant.business_category && (
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-muted-foreground">Type of business</dt>
                  <dd className="font-medium">{businessCategoryLabel(merchant.business_category)}</dd>
                </div>
              )}
              {merchant.ghana_card_number && (
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-muted-foreground">Ghana Card</dt>
                  <dd className="font-mono font-medium">{merchant.ghana_card_number}</dd>
                </div>
              )}
              {merchant.tin_number && (
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-muted-foreground">TIN</dt>
                  <dd className="font-mono font-medium">{merchant.tin_number}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">Paid out to</dt>
                <dd className="text-right font-medium">
                  <span className="block tabular-nums">
                    {!merchant.settlement_account_number
                      ? "Not set up yet"
                      : merchant.settlement_type === "MOMO"
                        ? `MoMo ${formatLocalPhone(merchant.settlement_account_number)}`
                        : `${merchant.settlement_bank_code} · ${merchant.settlement_account_number}`}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {merchant.resolved_account_name ?? "Name not checked yet"}
                  </span>
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">Terminals</dt>
                <dd className="font-medium tabular-nums">{merchant.terminal_count}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">Registered</dt>
                <dd className="font-medium">{formatDate(merchant.created_at)}</dd>
              </div>
            </dl>

            {merchant.status === "PENDING_KYC" && (
              <p className="text-sm text-muted-foreground">
                Check the owner&apos;s Ghana Card matches their name before approving.
                {!merchant.settlement_account_number && " They also need to finish Payout setup in their dashboard first."}
              </p>
            )}

            {merchant.status === "KYC_REJECTED" && merchant.kyc_rejection_reason && (
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">Rejected:</span> {merchant.kyc_rejection_reason}
              </p>
            )}

            <div className="mt-auto flex flex-col gap-2">
              {actions.map((action) => (
                <Button
                  key={action.label}
                  size="lg"
                  variant={action.isDestructive ? "ghost" : "default"}
                  onClick={() => onChangeStatus(merchant, action)}
                  className={cn(action.isDestructive && "text-destructive hover:bg-destructive/10 hover:text-destructive")}
                >
                  {action.label}
                </Button>
              ))}
              <Button asChild size="lg" variant="outline" className="bg-card">
                <Link href={routes.auditFor(merchant.merchant_code)}>
                  <ClipboardTextIcon data-icon="inline-start" />
                  View audit trail
                </Link>
              </Button>
            </div>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}
