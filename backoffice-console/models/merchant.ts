// merchant_code, business_name and settlement_msisdn come from the MERCHANTS table in the master spec.
// PENDING_KYC covers the "merchant KYC/onboarding" step the spec mentions.
export type MerchantStatus = "PENDING_KYC" | "ACTIVE" | "SUSPENDED";

export interface MerchantModel {
  id: string;
  merchant_code: string;
  business_name: string;
  settlement_msisdn: string;
  status: MerchantStatus;
  terminal_count: number;
  created_at: string;
}

// POST /api/v1/admin/merchants (spec; not deployed yet).
export interface RegisterMerchantPayload {
  merchant_code: string;
  business_name: string;
  settlement_msisdn: string;
}

// Mock contract: approve KYC, suspend or reactivate.
export interface SetMerchantStatusPayload {
  id: string;
  status: MerchantStatus;
  reason: string;
}
