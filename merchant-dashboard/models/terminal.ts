export type TerminalKind = "POD" | "SOFTPOS";

// ACTIVE takes payments. PAUSED stays paired but refuses taps until resumed (like freezing a card).
export type TerminalStatus = "ACTIVE" | "PAUSED";

// GET /api/v1/merchant/terminals (spec; not deployed yet, so this shape is a mock).
// terminal_identifier, hardware_mac and last_heartbeat come from the TERMINALS table in the master spec.
export interface TerminalModel {
  id: string;
  terminal_identifier: string;
  kind: TerminalKind;
  status: TerminalStatus;
  hardware_mac: string | null;
  firmware_version: string;
  last_heartbeat: string;
  paired_at: string;
}

// The spec mentions a "+ Pair Terminal" setup modal but no endpoint, so this is a mock contract.
export interface PairTerminalPayload {
  kind: TerminalKind;
  pairing_code: string;
}

// Mock contracts: the spec doesn't list terminal actions for merchants yet.
export interface SetTerminalPausedPayload {
  id: string;
  paused: boolean;
}

export interface UnpairTerminalPayload {
  id: string;
}
