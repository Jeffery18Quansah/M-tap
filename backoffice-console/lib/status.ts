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
  KYC_REJECTED: { label: "KYC rejected", tone: "danger" },
  SUSPENDED: { label: "Suspended", tone: "danger" },
  INACTIVE: { label: "Inactive", tone: "muted" },
};

export const tokenStatusDisplay: Record<TokenStatus, StatusDisplay> = {
  UNCLAIMED: { label: "Unclaimed", tone: "muted" },
  PENDING_ACTIVATION: { label: "Pending activation", tone: "warning" },
  ACTIVE: { label: "Active", tone: "success" },
  FROZEN: { label: "Frozen", tone: "info" },
  REVOKED: { label: "Revoked", tone: "danger" },
};

// A terminal counts as online if it is active and checked in within this window (the backend uses the same 2 minutes).
const ONLINE_WINDOW_MS = 2 * 60_000;

export function isOnline(terminal: { status: string; last_heartbeat: string | null }, now: number): boolean {
  return (
    terminal.status === "ACTIVE" &&
    terminal.last_heartbeat !== null &&
    now - new Date(terminal.last_heartbeat).getTime() < ONLINE_WINDOW_MS
  );
}

export const terminalStatusDisplay: Record<string, StatusDisplay> = {
  PAUSED: { label: "Paused", tone: "warning" },
  UNPAIRED: { label: "Unpaired", tone: "muted" },
  INACTIVE: { label: "Inactive", tone: "muted" },
};

export const onlineDisplay: StatusDisplay = { label: "Online", tone: "success" };
export const offlineDisplay: StatusDisplay = { label: "Offline", tone: "danger" };
