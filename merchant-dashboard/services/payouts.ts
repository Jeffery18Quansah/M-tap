import type {
  ResolvedPayoutAccountModel,
  SavePayoutAccountPayload,
  ResolvePayoutPayload,
  PayoutAccountModel,
} from "@/models/payout";
import type { MerchantApiModel } from "@/models/merchant";

import type { PayoutProvider } from "@/lib/payout-providers";
import { toPayoutAccount } from "@/services/auth";
import { http } from "@/lib/http";

// 1. Check the account with Paystack (through our backend) so the merchant can confirm the name.
export const resolvePayoutAccountService = async ({
  provider_code,
  account_number,
}: ResolvePayoutPayload): Promise<ResolvedPayoutAccountModel> => {
  const { data } = await http.get<ResolvedPayoutAccountModel>("/settlement/resolve-account", {
    params: { account_number, bank_code: provider_code },
  });
  return { account_name: data.account_name };
};

// 2. Text a confirmation code to the owner's phone (owners only). No code is needed, and none is
//    sent, for the first payout account set up within 30 minutes of signing up: the owner has just
//    proved their number. An older backend doesn't send code_required, so treat that as needed.
export const requestPayoutOtpService = async (): Promise<{ code_required: boolean }> => {
  const { data } = await http.post<{ code_required?: boolean }>("/merchant/settlement-account/request-otp");
  return { code_required: data?.code_required !== false };
};

// 3. Save the account (with that code, when one was needed). The backend checks the name with Paystack again
//    and updates the Paystack subaccount if the business already has one.
export const savePayoutAccountService = async ({
  method,
  provider_code,
  account_number,
  otp,
}: SavePayoutAccountPayload): Promise<PayoutAccountModel> => {
  const { data } = await http.patch<MerchantApiModel>("/merchant/settlement-account", {
    ...(otp ? { otp } : {}),
    settlement_type: method,
    settlement_bank_code: provider_code,
    settlement_account_number: account_number,
  });

  const account = toPayoutAccount(data);
  if (!account) throw new Error("We couldn't save that account. Please try again.");

  return account;
};

// Ghana banks Paystack can pay out to, with Paystack's own codes.
export const getBankProvidersService = async (): Promise<PayoutProvider[]> => {
  const { data } = await http.get<{ banks: { code: string; name: string }[] }>("/settlement/banks", {
    params: { type: "BANK" },
  });
  return data.banks.map(({ code, name }) => ({ code, name }));
};
