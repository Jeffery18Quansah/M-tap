import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { SessionModel } from "@/models/merchant";

import { requestPayoutOtpService, resolvePayoutAccountService, savePayoutAccountService } from "@/services/payouts";

import { sessionQueryKey } from "./use-session";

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
