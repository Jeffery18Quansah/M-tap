// SETTLED/PENDING/DECLINED/TIMEOUT match the transactions.settlement_state column in the master spec.
export type SettlementState = "PENDING" | "SETTLED" | "DECLINED" | "TIMEOUT";

export type MobileNetwork = "MTN" | "Telecel" | "AirtelTigo";

// One customer tap at this merchant's counter. Mock shape until /merchant/stream ships;
// fields follow the CSV export columns in the spec (Timestamp, Reference, Terminal, Network, Amount, Status).
export interface TapModel {
  id: string;
  reference: string;
  terminal_id: string;
  network: MobileNetwork;
  amount_pesewas: number;
  settlement_state: SettlementState;
  created_at: string;
}

// What the live stream sends: a new tap, or a status change on one we already have.
export interface TapStreamEvent {
  type: "tap.created" | "tap.updated";
  tap: TapModel;
}

export type StreamStatus = "connecting" | "live" | "reconnecting";
