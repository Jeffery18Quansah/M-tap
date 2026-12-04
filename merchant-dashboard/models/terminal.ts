export type TerminalKind = "POD" | "SOFTPOS";

// ACTIVE takes payments. PAUSED stays paired but refuses taps until resumed (like freezing a card).
export type TerminalStatus = "ACTIVE" | "PAUSED";

// Mapped from GET /api/v1/merchant/terminals by services/terminals.ts.
export interface TerminalModel {
  id: string;
  terminal_identifier: string;
  kind: TerminalKind;
  status: TerminalStatus;
  hardware_mac: string | null;
  firmware_version: string;
  // null if the device has never checked in.
  last_heartbeat: string | null;
  paired_at: string;
}

export interface PairTerminalPayload {
  kind: TerminalKind;
  pairing_code: string;
}

export interface SetTerminalPausedPayload {
  id: string;
  paused: boolean;
}

export interface UnpairTerminalPayload {
  id: string;
}

// The backend's raw terminal.
export interface TerminalApiModel {
  id: string;
  terminal_identifier: string;
  terminal_type: "ESP32_POD" | "SOFTPOS_ANDROID";
  status: string;
  hardware_mac?: string | null;
  firmware_version: string;
  last_heartbeat?: string | null;
  created_at: string;
}
