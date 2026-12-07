import type { PayoutAccountModel } from "@/models/payout";

export type MerchantRole = "MERCHANT_OWNER" | "MERCHANT_MANAGER" | "MERCHANT_CASHIER" | "MERCHANT";

// Built from GET /api/v1/merchant/me (the signed-in operator plus their business).
export interface SessionModel {
  phone_number: string;
  full_name: string | null;
  role: MerchantRole;
  merchant_code: string;
  business_name: string;
  // PENDING_KYC, ACTIVE, KYC_REJECTED, SUSPENDED or INACTIVE.
  merchant_status: string;
  // null until the business has a verified payout account (set at registration or in Payout setup).
  payout_account: PayoutAccountModel | null;
}

// From GET /api/v1/merchant/summary. pending_payout_pesewas is null for cashiers,
// who aren't allowed to read the summary; the rest is then worked out from today's taps.
// Totals for a range of days (just today on a fresh Live page).
export interface MerchantSummaryModel {
  collected_pesewas: number;
  pending_payout_pesewas: number | null;
  paid_taps: number;
  declined_taps: number; // declined or timed out
  average_ticket_pesewas: number;
}

// The backend's raw shapes, mapped into the models above by services/.
export interface MerchantApiModel {
  merchant_code: string;
  business_name: string;
  settlement_type: string;
  settlement_bank_code: string;
  settlement_account_number: string;
  resolved_account_name?: string | null;
  paystack_subaccount_code?: string | null;
  status: string;
  updated_at: string;
}

export interface MerchantMeApiModel {
  user_id: string;
  phone_number: string;
  full_name?: string | null;
  role: MerchantRole;
  merchant: MerchantApiModel;
}

export interface MerchantSummaryApiModel {
  todays_collections_pesewas: number;
  pending_paystack_settlement_pesewas: number;
  completed_tap_count: number;
  declined_tap_count: number;
  average_ticket_pesewas: number;
}

// Owners and managers can pair, pause and unpair terminals and download reports.
export function canManage(role: MerchantRole | undefined): boolean {
  return role === "MERCHANT_OWNER" || role === "MERCHANT_MANAGER" || role === "MERCHANT";
}

// Only the owner can change where payouts go.
export function isOwner(role: MerchantRole | undefined): boolean {
  return role === "MERCHANT_OWNER" || role === "MERCHANT";
}
