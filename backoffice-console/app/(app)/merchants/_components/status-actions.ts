import type { MerchantStatus } from "@/models/merchant";

export interface StatusAction {
  nextStatus: MerchantStatus;
  label: string;
  description: string;
  isDestructive: boolean;
}

// The one status change each state allows. Suspending is the only destructive one.
export const statusActions: Record<MerchantStatus, StatusAction> = {
  PENDING_KYC: {
    nextStatus: "ACTIVE",
    label: "Approve KYC",
    description: "The merchant can pair terminals and take payments once approved. Note which documents you checked.",
    isDestructive: false,
  },
  ACTIVE: {
    nextStatus: "SUSPENDED",
    label: "Suspend merchant",
    description: "Every terminal for this merchant stops taking payments straight away. Taps already in progress still settle.",
    isDestructive: true,
  },
  SUSPENDED: {
    nextStatus: "ACTIVE",
    label: "Reactivate merchant",
    description: "Their terminals can take payments again. Explain what was resolved.",
    isDestructive: false,
  },
};
