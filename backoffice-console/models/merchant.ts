// From the merchants table. PENDING_KYC and KYC_REJECTED are self-registered merchants a reviewer hasn't approved.
export type MerchantStatus = "PENDING_KYC" | "KYC_REJECTED" | "ACTIVE" | "SUSPENDED" | "INACTIVE";

export interface MerchantModel {
  id: string;
  merchant_code: string;
  business_name: string;
  // The contact number; the owner signs in to the dashboard with it.
  settlement_msisdn: string;
  settlement_type: "MOMO" | "BANK";
  settlement_bank_code: string;
  settlement_account_number: string;
  // The account holder's name as Paystack confirmed it.
  resolved_account_name: string | null;
  status: MerchantStatus;
  kyc_rejection_reason: string | null;
  terminal_count: number;
  created_at: string;
  // What the business gave when it signed up (self-registered shops), for the KYC review.
  // The API only ever returns the Ghana Card number masked (GHA-•••••6789-0).
  business_category: string | null;
  ghana_card_number: string | null;
  tin_number: string | null;
  owner_name: string | null;
}

// POST /admin/merchants. Staff-registered merchants are active straight away.
export interface RegisterMerchantPayload {
  // Optional: the backend makes one up (MCH-XXXXXX) when left out.
  merchant_code?: string;
  business_name: string;
  settlement_msisdn: string;
}

export interface SetMerchantStatusPayload {
  merchant: MerchantModel;
  status: MerchantStatus;
  reason: string;
}

// Each list call is one page from GET /admin/merchants.
export interface MerchantPageApiModel {
  items: (Omit<
    MerchantModel,
    | "resolved_account_name"
    | "kyc_rejection_reason"
    | "business_category"
    | "ghana_card_number"
    | "tin_number"
    | "owner_name"
  > & {
    resolved_account_name?: string;
    kyc_rejection_reason?: string;
    business_category?: string;
    ghana_card_number?: string;
    tin_number?: string;
    owner_name?: string;
  })[];
  total_count: number;
}
