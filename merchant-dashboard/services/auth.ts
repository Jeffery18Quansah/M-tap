import type { MerchantApiModel, MerchantMeApiModel, SessionModel } from "@/models/merchant";
import type { PayoutAccountModel, PayoutMethod } from "@/models/payout";

import { providerName } from "@/lib/payout-providers";
import { http, isUnauthorized } from "@/lib/http";

// The business has a payout account once its settlement details were checked with Paystack
// (resolved_account_name is set at registration or by PATCH /merchant/settlement-account).
export function toPayoutAccount(merchant: MerchantApiModel): PayoutAccountModel | null {
  if (!merchant.resolved_account_name || !merchant.settlement_account_number) return null;

  const method: PayoutMethod = merchant.settlement_type === "BANK" ? "BANK" : "MOMO";

  return {
    subaccount_code: merchant.paystack_subaccount_code ?? null,
    method,
    provider_code: merchant.settlement_bank_code,
    provider_name: providerName(method, merchant.settlement_bank_code),
    account_number: merchant.settlement_account_number,
    account_name: merchant.resolved_account_name,
    created_at: merchant.updated_at,
  };
}

function toSession(me: MerchantMeApiModel): SessionModel {
  return {
    phone_number: me.phone_number,
    full_name: me.full_name ?? null,
    role: me.role,
    merchant_code: me.merchant.merchant_code,
    business_name: me.merchant.business_name,
    merchant_status: me.merchant.status,
    payout_account: toPayoutAccount(me.merchant),
  };
}

export const requestLoginOtpService = async (phone_number: string): Promise<void> => {
  await http.post("/auth/merchant/request-otp", { phone_number });
};

// Signed out (or the session can't be refreshed) means null, not an error.
export const getSessionService = async (): Promise<SessionModel | null> => {
  try {
    const { data } = await http.get<MerchantMeApiModel>("/merchant/me");
    return toSession(data);
  } catch (error) {
    if (isUnauthorized(error)) return null;
    throw error;
  }
};

// verify-otp sets the HttpOnly session cookies; /merchant/me then says who signed in.
export const verifyLoginOtpService = async (phone_number: string, otp: string): Promise<SessionModel> => {
  await http.post("/auth/merchant/verify-otp", { phone_number, otp });

  const session = await getSessionService();
  if (!session) throw new Error("We couldn't sign you in. Please try again.");

  return session;
};

export interface RegisterMerchantPayload {
  business_name: string;
  business_category: string;
  full_name: string;
  // 233XXXXXXXXX. The owner signs in with it; payout details come next, in Payout setup.
  phone_number: string;
  // The SMS code sent to phone_number, proving the owner holds it.
  otp: string;
  ghana_card_number: string;
  tin_number: string;
}

// Creates the business (waiting for M-Tap's review) and signs the owner in with HttpOnly cookies.
// Texts the code a new owner enters to prove the number is theirs.
export const requestRegisterOtpService = async (phone_number: string): Promise<void> => {
  await http.post("/auth/merchant/register/request-otp", { phone_number });
};

export const registerMerchantService = async (payload: RegisterMerchantPayload): Promise<SessionModel> => {
  await http.post("/auth/merchant/register", payload);

  const session = await getSessionService();
  if (!session) throw new Error("Your shop is registered. Sign in with your phone number to continue.");

  return session;
};

export const signOutService = async (): Promise<void> => {
  await http.post("/auth/logout");
};
