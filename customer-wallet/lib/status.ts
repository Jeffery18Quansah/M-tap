import type { SettlementState } from "@/models/transaction";
import type { TokenStatus } from "@/models/token";

export type StatusTone = "success" | "warning" | "danger" | "info" | "muted";

export interface StatusDisplay {
  label: string;
  tone: StatusTone;
}

export const tokenStatusDisplay: Record<TokenStatus, StatusDisplay> = {
  ACTIVE: { label: "Active", tone: "success" },
  FROZEN: { label: "Frozen", tone: "info" },
  PENDING_ACTIVATION: { label: "Pending", tone: "warning" },
  REVOKED: { label: "Revoked", tone: "muted" },
};

export const settlementStateDisplay: Record<SettlementState, StatusDisplay> = {
  SETTLED: { label: "Paid", tone: "success" },
  PENDING: { label: "Pending", tone: "warning" },
  DECLINED: { label: "Declined", tone: "danger" },
  TIMEOUT: { label: "Timed out", tone: "danger" },
};
