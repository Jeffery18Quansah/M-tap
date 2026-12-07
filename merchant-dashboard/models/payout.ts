// Merchants are paid out through Paystack, to the settlement account saved on the business.

export type PayoutMethod = "MOMO" | "BANK";

export interface PayoutAccountModel {
  // Paystack's id for the merchant's subaccount, e.g. "ACCT_8f4s1eq7ml".
  // null until M-Tap approves the business's KYC and creates the subaccount.
  subaccount_code: string | null;
  method: PayoutMethod;
  provider_code: string;
  provider_name: string;
  // MoMo number in E.164 (233XXXXXXXXX) or a bank account number.
  account_number: string;
  // The name the bank or mobile network has on the account.
  account_name: string;
  // When the payout details were last changed.
  created_at: string;
}

// Step 1: look up the account so the merchant can confirm the name before saving anything.
export interface ResolvePayoutPayload {
  method: PayoutMethod;
  provider_code: string;
  account_number: string;
}

export interface ResolvedPayoutAccountModel {
  account_name: string;
}

// Step 2: save the confirmed details, with the code the backend texted to the owner (if it asked for one).
export interface SavePayoutAccountPayload extends ResolvePayoutPayload {
  // Left out when the backend said no code is needed (first setup right after sign-up).
  otp?: string;
}
