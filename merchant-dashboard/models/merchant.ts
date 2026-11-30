import type { PayoutAccountModel } from "@/models/payout";

export interface SessionModel {
  phone_number: string;
  merchant_code: string;
  business_name: string;
  // null until the merchant sets up their Paystack payout account during onboarding.
  payout_account: PayoutAccountModel | null;
}

// GET /api/v1/merchant/summary (spec; not deployed yet, so this shape is a mock).
export interface MerchantSummaryModel {
  collected_today_pesewas: number;
  pending_payout_pesewas: number;
  taps_today: number;
  average_ticket_pesewas: number;
}
