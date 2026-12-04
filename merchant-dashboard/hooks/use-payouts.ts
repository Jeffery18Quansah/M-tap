import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { SessionModel } from "@/models/merchant";

import {
  getBankProvidersService,
  requestPayoutOtpService,
  resolvePayoutAccountService,
  savePayoutAccountService,
} from "@/services/payouts";
import { bankProviders, type PayoutProvider } from "@/lib/payout-providers";

import { sessionQueryKey } from "./use-session";

// The live bank list, or the built-in one while it loads or if the backend can't reach Paystack.
export const useBankProviders = (): PayoutProvider[] => {
  const { data } = useQuery({ queryKey: ["settlement", "banks"], queryFn: getBankProvidersService, staleTime: 60 * 60_000 });
  return data && data.length > 0 ? data : bankProviders;
};

export const useResolvePayoutAccount = () => useMutation({ mutationFn: resolvePayoutAccountService });

export const useRequestPayoutOtp = () => useMutation({ mutationFn: requestPayoutOtpService });

// Once the account is saved, store it on the session so the dashboard unlocks straight away.
export const useSavePayoutAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: savePayoutAccountService,
    onSuccess: (payout_account) =>
      queryClient.setQueryData<SessionModel | null>(sessionQueryKey, (session) =>
        session ? { ...session, payout_account } : session,
      ),
  });
};
