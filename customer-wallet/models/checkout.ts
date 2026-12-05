import type { SettlementState } from "@/models/transaction";

// The payment a POS pod created when a phone tapped it (Reverse Tap). GET /api/v1/checkout/reverse-tap/:tx_id
export interface CheckoutIntentModel {
  tx_id: string;
  // OPEN can be paid. CLAIMED already has a payment started; EXPIRED pods time out after 3 minutes.
  status: "OPEN" | "CLAIMED" | "EXPIRED";
  merchant_name: string;
  terminal_id: string;
  amount_pesewas: number;
}

// POST /api/v1/checkout/reverse-tap (tag_uid is sent as virtual_token).
export interface ReverseTapPayload {
  tx_id: string;
  tag_uid: string;
}

export interface CheckoutStatusModel {
  tx_id: string;
  settlement_state: SettlementState;
}
