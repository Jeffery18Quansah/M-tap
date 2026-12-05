// SETTLED/PENDING/DECLINED/TIMEOUT match the transactions.settlement_state column.
export type SettlementState = "PENDING" | "SETTLED" | "DECLINED" | "TIMEOUT";

export type MobileNetwork = "MTN" | "Telecel" | "AirtelTigo" | "Unknown";

// One customer tap at this merchant's counter, mapped from the backend's transaction rows
// and stream events by services/merchant.ts.
export interface TapModel {
  id: string;
  reference: string;
  // The terminal's identifier, e.g. "POD_001".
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

// GET /api/v1/merchant/transactions items.
export interface MerchantTransactionApiModel {
  id: string;
  external_reference: string;
  terminal_identifier: string;
  amount_pesewas: number;
  settlement_state: SettlementState;
  network: string;
  created_at: string;
}

export interface MerchantTransactionPageApiModel {
  items: MerchantTransactionApiModel[];
  total_count: number;
  page: number;
  limit: number;
}

// The data of a tap.created / tap.updated event on GET /api/v1/merchant/stream.
export interface MerchantTapEventApiModel {
  event_id: string;
  event_type: "tap.created" | "tap.updated";
  transaction_id: string;
  external_reference: string;
  terminal_identifier?: string;
  amount_pesewas: number;
  settlement_state: SettlementState;
  network?: string;
  timestamp: string;
}
