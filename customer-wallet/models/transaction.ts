export type SettlementState = "PENDING" | "SETTLED" | "DECLINED" | "TIMEOUT";

export interface TransactionModel {
  id: string;
  merchant_name: string;
  terminal_id: string;
  tag_uid: string;
  amount_pesewas: number;
  settlement_state: SettlementState;
  created_at: string;
}

export interface TransactionPageModel {
  items: TransactionModel[];
  next_cursor: string | null;
}
