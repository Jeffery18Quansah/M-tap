// The five inventory states for factory NTAG213 cards and stickers.
export type TokenStatus = "UNCLAIMED" | "PENDING_ACTIVATION" | "ACTIVE" | "FROZEN" | "REVOKED";

export interface TokenInventoryModel {
  counts: Record<TokenStatus, number>;
  total: number;
  batches: TokenBatchModel[];
}

export interface TokenBatchModel {
  id: string;
  file_name: string;
  uploaded_at: string;
  // The staff email, when the uploader is still a staff account.
  uploaded_by: string;
  accepted: number;
  skipped: number;
}

// POST /admin/tokens/batch. The CSV is checked in the browser first; only the valid UIDs are sent.
// Cards are what M-Tap ships first; stickers are still stocked.
export type InventoryTokenType = "PVC_CARD" | "PHYSICAL_TAG";

export interface TokenBatchPayload {
  uids: string[];
  file_name: string;
  token_type: InventoryTokenType;
}

export interface TokenBatchResultModel {
  batch: TokenBatchModel;
}

// GET /admin/tokens/:tag_uid
export interface TagLookupModel {
  tag_uid: string;
  status: TokenStatus;
  token_type: string;
  batch_file_name: string | null;
  customer_msisdn: string | null;
  activated_at: string | null;
  failed_prompt_count: number;
}

export interface TokenBatchApiModel {
  id: string;
  filename: string;
  uploaded_by: string;
  total_count: number;
  inserted_count: number;
  duplicate_count: number;
  created_at: string;
}

// One row of GET /admin/tokens/inventory: every card or sticker we've made, linked or not.
export interface TokenRowModel {
  tag_uid: string;
  status: TokenStatus;
  token_type: string;
  customer_msisdn: string | null;
  batch_file_name: string | null;
  activated_at: string | null;
  updated_at: string;
}

export interface TokenListQueryModel {
  status: TokenStatus | "";
  // A card ID (or its start) or a customer's phone number.
  q: string;
  page: number;
}

export interface TokenListModel {
  tokens: TokenRowModel[];
  total: number;
  page: number;
  page_count: number;
}

export interface TokenRowApiModel {
  tag_uid: string;
  status: TokenStatus;
  token_type: string;
  activated_at?: string;
  updated_at: string;
  customer_phone?: string;
  batch_name?: string;
}
