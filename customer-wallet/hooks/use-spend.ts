import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getSpendSummaryService, updateDailyLimitService } from "@/services/customer";

const spendQueryKey = ["spend-summary"];

export const useSpendSummary = () =>
  useQuery({ queryKey: spendQueryKey, queryFn: getSpendSummaryService });

export const useUpdateDailyLimit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateDailyLimitService,
    onSuccess: (summary) => queryClient.setQueryData(spendQueryKey, summary),
  });
};
