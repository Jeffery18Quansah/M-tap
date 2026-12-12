import type { TerminalModel } from "@/models/terminal";
import type { StatusDisplay } from "@/lib/status";

// A terminal counts as online if it checked in within this window (the backend uses the same 2 minutes).
const ONLINE_WINDOW_MS = 2 * 60_000;

// null means the device has never checked in.
export function isTerminalOnline(lastHeartbeat: string | null, now: number): boolean {
  return lastHeartbeat !== null && now - new Date(lastHeartbeat).getTime() < ONLINE_WINDOW_MS;
}

// Every terminal is a counter pod.
export const TERMINAL_LABEL = "Counter pod";

const onlineDisplay: StatusDisplay = { label: "Online", tone: "success" };
const offlineDisplay: StatusDisplay = { label: "Offline", tone: "danger" };
const pausedDisplay: StatusDisplay = { label: "Paused", tone: "info" };

// The one status shown on a terminal. "Paused" wins because it's what the merchant chose;
// otherwise it's Online/Offline from the last heartbeat.
export function terminalStatusDisplay(terminal: TerminalModel, now: number): StatusDisplay {
  if (terminal.status === "PAUSED") return pausedDisplay;

  return isTerminalOnline(terminal.last_heartbeat, now) ? onlineDisplay : offlineDisplay;
}

// Connection only, ignoring Paused (shown as its own row in the details panel).
export function connectionDisplay(lastHeartbeat: string | null, now: number): StatusDisplay {
  return isTerminalOnline(lastHeartbeat, now) ? onlineDisplay : offlineDisplay;
}

export const PAIRING_CODE_MAX = 16;

// As typed: letters and numbers only, 16 at most, in dashed groups of four ("PAIR-9021").
export function formatPairingCodeInput(raw: string): string {
  return (
    normalisePairingCode(raw)
      .slice(0, PAIRING_CODE_MAX)
      .match(/.{1,4}/g)
      ?.join("-") ?? ""
  );
}

// People may type spaces, dashes or lowercase; the backend compares codes the same way.
export function normalisePairingCode(raw: string): string {
  return raw.replace(/[^0-9a-z]/gi, "").toUpperCase();
}
