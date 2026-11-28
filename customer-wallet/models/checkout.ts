import type { SettlementState } from "@/models/transaction";

// The payment a POS pod created when a phone tapped it (Reverse Tap). Mock shape for now.
export interface CheckoutIntentModel {
  tx_id: string;
  merchant_name: string;
  terminal_id: string;
  amount_pesewas: number;
}

// POST /api/v1/checkout/reverse-tap (spec; not deployed yet).
export interface ReverseTapPayload {
  tx_id: string;
  tag_uid: string;
}

export interface CheckoutStatusModel {
  tx_id: string;
  settlement_state: SettlementState;
}
