import type { MerchantStatus } from "@/models/merchant";
import type { TokenStatus } from "@/models/token";

export type StatusTone = "success" | "warning" | "danger" | "info" | "muted";

export interface StatusDisplay {
  label: string;
  tone: StatusTone;
}

export const merchantStatusDisplay: Record<MerchantStatus, StatusDisplay> = {
  ACTIVE: { label: "Active", tone: "success" },
  PENDING_KYC: { label: "Awaiting KYC", tone: "warning" },
  SUSPENDED: { label: "Suspended", tone: "danger" },
};

export const tokenStatusDisplay: Record<TokenStatus, StatusDisplay> = {
  UNCLAIMED: { label: "Unclaimed", tone: "muted" },
  PENDING_ACTIVATION: { label: "Pending activation", tone: "warning" },
  ACTIVE: { label: "Active", tone: "success" },
  FROZEN: { label: "Frozen", tone: "info" },
  REVOKED: { label: "Revoked", tone: "danger" },
};

// A terminal counts as online if it checked in within this window.
// Assumption until the backend confirms how often pods send a heartbeat.
const ONLINE_WINDOW_MS = 2 * 60_000;

export function isOnline(lastHeartbeat: string, now: number): boolean {
  return now - new Date(lastHeartbeat).getTime() < ONLINE_WINDOW_MS;
}

export const onlineDisplay: StatusDisplay = { label: "Online", tone: "success" };
export const offlineDisplay: StatusDisplay = { label: "Offline", tone: "danger" };
