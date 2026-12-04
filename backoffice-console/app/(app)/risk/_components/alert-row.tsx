"use client";

import { ClipboardTextIcon, LockOpenIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import Link from "next/link";

import type { VelocityAlertModel } from "@/models/risk";
import { formatDayAndTime, formatLastSeen } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import { maskMsisdn } from "@/lib/format";
import { tokenTypeLabel } from "@/lib/audit";
import { routes } from "@/routes";

interface AlertRowInterface {
  alert: VelocityAlertModel;
  index: number;
  now: number;
  onUnfreeze: () => void;
}

export default function AlertRow({ alert, index, now, onUnfreeze }: AlertRowInterface) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      aria-label={`Frozen tag ${alert.tag_uid}`}
      className="flex flex-col gap-5 rounded-[1.75rem] border bg-card p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="flex min-w-0 flex-col gap-4">
        <div>
          <p className="font-mono text-lg font-semibold tracking-wide">{alert.tag_uid}</p>
          <p className="text-sm">
            <span className="font-medium text-info">Frozen</span>{" "}
            <span className="text-muted-foreground" title={formatDayAndTime(alert.frozen_at)}>
              {formatLastSeen(alert.frozen_at, now).toLowerCase()} · velocity rule
            </span>
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted-foreground">Customer</dt>
            <dd className="font-medium tabular-nums">{alert.customer_msisdn ? maskMsisdn(alert.customer_msisdn) : "Not linked"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Token</dt>
            <dd className="font-medium">{tokenTypeLabel(alert.token_type)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Unconfirmed prompts</dt>
            <dd className="font-medium tabular-nums">{alert.failed_prompt_count}</dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row lg:shrink-0">
        <Button asChild variant="outline" size="lg" className="bg-card">
          <Link href={routes.auditFor(alert.tag_uid)}>
            <ClipboardTextIcon data-icon="inline-start" />
            Audit trail
          </Link>
        </Button>
        <Button size="lg" onClick={onUnfreeze}>
          <LockOpenIcon data-icon="inline-start" />
          Unfreeze tag
        </Button>
      </div>
    </motion.article>
  );
}
