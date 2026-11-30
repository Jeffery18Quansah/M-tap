// The five inventory states the spec lists for factory NTAG213 cards and stickers.
export type TokenStatus = "UNCLAIMED" | "PENDING_ACTIVATION" | "ACTIVE" | "FROZEN" | "REVOKED";

export interface TokenInventoryModel {
  counts: Record<TokenStatus, number>;
  total: number;
}

export interface TokenBatchModel {
  id: string;
  batch_code: string;
  uploaded_at: string;
  uploaded_by: string;
  accepted: number;
  skipped: number;
}

// POST /api/v1/admin/tokens/batch (spec; not deployed yet). The CSV is checked in the browser first.
export interface TokenBatchPayload {
  uids: string[];
  file_name: string;
}

export interface TokenBatchResultModel {
  batch: TokenBatchModel;
  // UIDs already in the inventory are skipped rather than failing the whole batch.
  already_registered: number;
}

// Mock contract: look up one tag by UID.
export interface TagLookupModel {
  tag_uid: string;
  status: TokenStatus;
  batch_code: string;
  customer_msisdn: string | null;
  activated_at: string | null;
  failed_prompt_count: number;
}
