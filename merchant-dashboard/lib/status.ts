import type { SettlementState } from "@/models/tap";

export type StatusTone = "success" | "warning" | "danger" | "info" | "muted";

export interface StatusDisplay {
  label: string;
  tone: StatusTone;
}

export const settlementStateDisplay: Record<SettlementState, StatusDisplay> = {
  SETTLED: { label: "Paid", tone: "success" },
  PENDING: { label: "Pending", tone: "warning" },
  DECLINED: { label: "Declined", tone: "danger" },
  TIMEOUT: { label: "Timed out", tone: "danger" },
};
