import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getSpendingHistoryService, getSpendSummaryService, updateDailyLimitService } from "@/services/customer";

// The history key starts with the summary's, so a payment (which invalidates ["spend-summary"])
// refreshes both.
const spendQueryKey = ["spend-summary"];
const spendingHistoryQueryKey = [...spendQueryKey, "history"];

export const useSpendSummary = () =>
  useQuery({ queryKey: spendQueryKey, queryFn: getSpendSummaryService });

export const useSpendingHistory = () =>
  useQuery({ queryKey: spendingHistoryQueryKey, queryFn: () => getSpendingHistoryService(30) });

export const useUpdateDailyLimit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateDailyLimitService,
    onSuccess: (summary) => queryClient.setQueryData(spendQueryKey, summary),
  });
};
