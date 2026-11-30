import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { SessionModel } from "@/models/merchant";

import { createSubaccountService, resolvePayoutAccountService } from "@/services/payouts";

import { sessionQueryKey } from "./use-session";

export const useResolvePayoutAccount = () => useMutation({ mutationFn: resolvePayoutAccountService });

// Once the subaccount exists, store it on the session so the dashboard unlocks straight away.
export const useCreateSubaccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createSubaccountService,
    onSuccess: (payout_account) =>
      queryClient.setQueryData<SessionModel | null>(sessionQueryKey, (session) =>
        session ? { ...session, payout_account } : session,
      ),
  });
};
