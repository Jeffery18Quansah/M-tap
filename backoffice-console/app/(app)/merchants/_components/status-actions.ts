import type { MerchantStatus } from "@/models/merchant";

export interface StatusAction {
  nextStatus: MerchantStatus;
  label: string;
  description: string;
  isDestructive: boolean;
}

const approve: StatusAction = {
  nextStatus: "ACTIVE",
  label: "Approve KYC",
  description:
    "M-Tap checks the payout account with Paystack and sets up the merchant's split. They can pair terminals and take payments once approved. Note which documents you checked.",
  isDestructive: false,
};

const reactivate: StatusAction = {
  nextStatus: "ACTIVE",
  label: "Reactivate merchant",
  description: "Their terminals can take payments again. Explain what was resolved.",
  isDestructive: false,
};

// The status changes each state allows, main action first. Every one needs a reason for the audit log.
export const statusActions: Record<MerchantStatus, StatusAction[]> = {
  PENDING_KYC: [
    approve,
    {
      nextStatus: "KYC_REJECTED",
      label: "Reject KYC",
      description: "The merchant can't take payments. Your reason is saved with their record, so say what's missing.",
      isDestructive: true,
    },
  ],
  KYC_REJECTED: [approve],
  ACTIVE: [
    {
      nextStatus: "SUSPENDED",
      label: "Suspend merchant",
      description: "Every terminal for this merchant stops taking payments straight away. Taps already in progress still settle.",
      isDestructive: true,
    },
  ],
  SUSPENDED: [reactivate],
  INACTIVE: [reactivate],
};
