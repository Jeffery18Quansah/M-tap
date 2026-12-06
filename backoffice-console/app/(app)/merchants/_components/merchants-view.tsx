"use client";

import { PlusIcon, StorefrontIcon } from "@phosphor-icons/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { merchantStatusDisplay } from "@/lib/status";
import type { MerchantModel, MerchantStatus } from "@/models/merchant";
import { useMerchants, useSetMerchantStatus } from "@/hooks";
import NativeSelect from "@/components/native-select";
import StateMessage from "@/components/state-message";
import ReasonDialog from "@/components/reason-dialog";
import ErrorMessage from "@/components/error-message";
import SearchInput from "@/components/search-input";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import FadeIn from "@/components/fade-in";

import RegisterMerchantDialog from "./register-merchant-dialog";
import MerchantsTable from "./merchants-table";
import type { StatusAction } from "./status-actions";
import MerchantPanel from "./merchant-panel";

const statusFilters: MerchantStatus[] = ["PENDING_KYC", "ACTIVE", "SUSPENDED", "KYC_REJECTED", "INACTIVE"];

// Links can open the page already filtered, e.g. /merchants?status=PENDING_KYC or ?q=MT-0001.
function statusFromUrl(value: string | null): MerchantStatus | "" {
  return statusFilters.find((status) => status === value) ?? "";
}

// The key restarts the filters whenever the link changes (e.g. a notification opened from this page).
export default function MerchantsView() {
  // routes or navigation
  const searchParams = useSearchParams();

  // variables
  const initialSearch = searchParams.get("q") ?? "";
  const initialStatus = statusFromUrl(searchParams.get("status"));

  return <Merchants key={`${initialSearch}|${initialStatus}`} initialSearch={initialSearch} initialStatus={initialStatus} />;
}

interface MerchantsInterface {
  initialSearch: string;
  initialStatus: MerchantStatus | "";
}

function Merchants({ initialSearch, initialStatus }: MerchantsInterface) {
  // state
  const [search, setSearch] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState<MerchantStatus | "">(initialStatus);
  const [isRegistering, setIsRegistering] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Kept separate from selectedId so the panel keeps its content while it animates closed.
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [changingStatusOf, setChangingStatusOf] = useState<MerchantModel | null>(null);
  const [action, setAction] = useState<StatusAction | null>(null);

  // hooks
  const { data: merchants, isPending, isError, error, refetch } = useMerchants();
  const setMerchantStatus = useSetMerchantStatus();

  // variables
  const query = search.trim().toLowerCase();
  const filteredMerchants =
    merchants?.filter(
      (merchant) =>
        (!statusFilter || merchant.status === statusFilter) &&
        (!query ||
          merchant.business_name.toLowerCase().includes(query) ||
          merchant.merchant_code.toLowerCase().includes(query)),
    ) ?? [];
  const pendingCount = merchants?.filter((merchant) => merchant.status === "PENDING_KYC").length ?? 0;
  const selectedMerchant = merchants?.find((merchant) => merchant.id === selectedId) ?? null;

  // functions
  const handleStatusDialogChange = (open: boolean) => {
    if (!open) {
      setChangingStatusOf(null);
      setAction(null);
      setMerchantStatus.reset();
    }
  };

  // The panel closes first, so the reason dialog never sits on top of the drawer.
  const handleStartStatusChange = (merchant: MerchantModel, nextAction: StatusAction) => {
    setIsPanelOpen(false);
    setChangingStatusOf(merchant);
    setAction(nextAction);
  };

  const handleConfirmStatus = (reason: string) => {
    if (!changingStatusOf || !action) return;

    setMerchantStatus.mutate(
      { merchant: changingStatusOf, status: action.nextStatus, reason },
      {
        onSuccess: (merchant) => {
          toast.success(`${merchant.business_name} is now ${merchantStatusDisplay[merchant.status].label.toLowerCase()}`);
          handleStatusDialogChange(false);
        },
      },
    );
  };

  return (
    <>
      <FadeIn>
        <PageHeader
          title="Merchants"
          description={
            pendingCount > 0
              ? `${pendingCount} ${pendingCount === 1 ? "merchant is" : "merchants are"} waiting for a KYC review.`
              : "Every business on the M-Tap network."
          }
          action={
            <Button
              variant="outline"
              size="lg"
              className="bg-card max-sm:size-12 max-sm:px-0"
              onClick={() => setIsRegistering(true)}
              aria-label="Register a merchant"
            >
              <PlusIcon data-icon="inline-start" />
              <span className="max-sm:hidden">Register merchant</span>
            </Button>
          }
        />
      </FadeIn>

      <FadeIn delay={0.03} className="flex flex-col gap-3 sm:flex-row">
        <SearchInput
          aria-label="Search merchants"
          placeholder="Search by name or merchant code"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="sm:max-w-sm sm:flex-1"
        />
        <NativeSelect
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as MerchantStatus | "")}
          className="sm:w-52"
        >
          <option value="">All statuses</option>
          {statusFilters.map((status) => (
            <option key={status} value={status}>
              {merchantStatusDisplay[status].label}
            </option>
          ))}
        </NativeSelect>
      </FadeIn>

      {isPending && <Skeleton className="h-96 rounded-[1.75rem]" aria-busy="true" aria-label="Loading merchants" />}

      {isError && (
        <div className="rounded-[1.75rem] border bg-card">
          <ErrorMessage description={getErrorMessage(error, "We couldn't load merchants.")} onRetry={() => refetch()} />
        </div>
      )}

      {merchants && filteredMerchants.length === 0 && (
        <div className="rounded-[1.75rem] border bg-card">
          <StateMessage
            icon={<StorefrontIcon size={24} aria-hidden="true" />}
            title={merchants.length === 0 ? "No merchants yet" : "No merchants match"}
            description={
              merchants.length === 0
                ? "Register the first business to start onboarding."
                : "Try a different name, code or status."
            }
          />
        </div>
      )}

      {filteredMerchants.length > 0 && (
        <FadeIn delay={0.06}>
          <MerchantsTable
            merchants={filteredMerchants}
            onSelect={(merchant) => {
              setSelectedId(merchant.id);
              setIsPanelOpen(true);
            }}
          />
        </FadeIn>
      )}

      <RegisterMerchantDialog open={isRegistering} onOpenChange={setIsRegistering} />

      <MerchantPanel
        merchant={selectedMerchant}
        open={isPanelOpen && Boolean(selectedMerchant)}
        onOpenChange={setIsPanelOpen}
        onChangeStatus={handleStartStatusChange}
      />

      <ReasonDialog
        open={Boolean(changingStatusOf)}
        onOpenChange={handleStatusDialogChange}
        title={action && changingStatusOf ? `${action.label}: ${changingStatusOf.business_name}?` : ""}
        description={action?.description ?? ""}
        confirmLabel={action?.label ?? "Confirm"}
        isDestructive={action?.isDestructive}
        isPending={setMerchantStatus.isPending}
        errorMessage={
          setMerchantStatus.error ? getErrorMessage(setMerchantStatus.error, "We couldn't change the status.") : undefined
        }
        onConfirm={handleConfirmStatus}
      />
    </>
  );
}
