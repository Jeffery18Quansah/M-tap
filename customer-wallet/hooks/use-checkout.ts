import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { getCheckoutIntentService, getCheckoutStatusService, payReverseTapService } from "@/services/checkout";

const POLL_EVERY_MS = 2000;

export const useCheckoutIntent = (txId: string) =>
  useQuery({
    queryKey: ["checkout", txId],
    queryFn: () => getCheckoutIntentService(txId),
    enabled: txId.length > 0,
  });

export const usePayReverseTap = () => useMutation({ mutationFn: payReverseTapService });

// Checks every 2 seconds while the customer approves the MoMo PIN prompt, then stops.
// Each attempt is its own transaction, so "Try again" never reuses the last attempt's result.
export const useCheckoutStatus = (transactionId: string | null) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["checkout-status", transactionId],
    queryFn: () => getCheckoutStatusService(transactionId ?? ""),
    enabled: Boolean(transactionId),
    refetchInterval: (current) => {
      const state = current.state.data?.settlement_state;

      return !state || state === "PENDING" ? POLL_EVERY_MS : false;
    },
  });

  // Once the payment is final, refresh spending and history so Home and Activity show it.
  const state = query.data?.settlement_state;
  useEffect(() => {
    if (!state || state === "PENDING") return;

    queryClient.invalidateQueries({ queryKey: ["spend-summary"] });
    queryClient.invalidateQueries({ queryKey: ["transactions"] });
  }, [state, queryClient]);

  return query;
};
