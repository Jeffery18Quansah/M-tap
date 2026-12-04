"use client";

import { ShieldCheckIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";

import type { VelocityAlertModel } from "@/models/risk";
import { useAlerts, useNow, useUnfreezeTag } from "@/hooks";
import StateMessage from "@/components/state-message";
import ReasonDialog from "@/components/reason-dialog";
import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/page-header";
import { getErrorMessage } from "@/lib/api-error";
import FadeIn from "@/components/fade-in";

import AlertRow from "./alert-row";

export default function RiskView() {
  // state
  const [unfreezing, setUnfreezing] = useState<VelocityAlertModel | null>(null);

  // hooks
  const { data: alerts, isPending, isError, error, refetch } = useAlerts();
  const unfreezeTag = useUnfreezeTag();
  const now = useNow();

  // variables
  const sortedAlerts = alerts ? [...alerts].sort((a, b) => b.frozen_at.localeCompare(a.frozen_at)) : [];

  // functions
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setUnfreezing(null);
      unfreezeTag.reset();
    }
  };

  const handleUnfreeze = (reason: string) => {
    if (!unfreezing) return;

    unfreezeTag.mutate(
      { tag_uid: unfreezing.tag_uid, reason },
      {
        onSuccess: () => {
          toast.success(`Tag ${unfreezing.tag_uid} is active again`);
          handleOpenChange(false);
        },
      },
    );
  };

  return (
    <>
      <FadeIn>
        <PageHeader
          title="Risk"
          description="Tags frozen automatically by the velocity rules. Review each one before unfreezing it."
        />
      </FadeIn>

      {isPending && (
        <div className="flex flex-col gap-3" aria-busy="true" aria-label="Loading alerts">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-36 rounded-[1.75rem]" />
          ))}
        </div>
      )}

      {isError && (
        <div className="rounded-[1.75rem] border bg-card">
          <ErrorMessage description={getErrorMessage(error, "We couldn't load the alerts.")} onRetry={() => refetch()} />
        </div>
      )}

      {alerts?.length === 0 && (
        <FadeIn delay={0.05} className="rounded-[1.75rem] border bg-card">
          <StateMessage
            icon={<ShieldCheckIcon size={24} aria-hidden="true" />}
            title="No frozen tags"
            description="When a tag trips a velocity rule it's frozen and shows up here for review."
          />
        </FadeIn>
      )}

      {sortedAlerts.length > 0 && (
        <ul className="flex flex-col gap-3" aria-label="Velocity alerts">
          {sortedAlerts.map((alert, index) => (
            <li key={alert.tag_uid}>
              <AlertRow alert={alert} index={index} now={now} onUnfreeze={() => setUnfreezing(alert)} />
            </li>
          ))}
        </ul>
      )}

      <ReasonDialog
        open={Boolean(unfreezing)}
        onOpenChange={handleOpenChange}
        title={`Unfreeze ${unfreezing?.tag_uid ?? "tag"}?`}
        description="The tag can take payments again straight away and its prompt counter resets. Only do this once you've confirmed the prompts were the customer's own."
        confirmLabel="Unfreeze tag"
        isPending={unfreezeTag.isPending}
        errorMessage={unfreezeTag.error ? getErrorMessage(unfreezeTag.error, "We couldn't unfreeze that tag.") : undefined}
        onConfirm={handleUnfreeze}
      />
    </>
  );
}
