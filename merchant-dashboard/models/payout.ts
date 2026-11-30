// Merchants are paid out through a Paystack subaccount, created during onboarding.
// PLACEHOLDER shapes until the live Paystack integration: they follow what Paystack's
// "resolve account" and "create subaccount" steps need, not a real backend contract.

export type PayoutMethod = "MOMO" | "BANK";

export interface PayoutAccountModel {
  // Paystack's id for the merchant's subaccount, e.g. "ACCT_8f4s1eq7ml".
  subaccount_code: string;
  method: PayoutMethod;
  provider_code: string;
  provider_name: string;
  // MoMo number in E.164 (233XXXXXXXXX) or a bank account number.
  account_number: string;
  // The name the bank or mobile network has on the account.
  account_name: string;
  created_at: string;
}

// Step 1: look up the account so the merchant can confirm the name before we create anything.
export interface ResolvePayoutPayload {
  method: PayoutMethod;
  provider_code: string;
  account_number: string;
}

export interface ResolvedPayoutAccountModel {
  account_name: string;
}

// Step 2: create the subaccount with the confirmed details.
export interface CreateSubaccountPayload extends ResolvePayoutPayload {
  business_name: string;
}
