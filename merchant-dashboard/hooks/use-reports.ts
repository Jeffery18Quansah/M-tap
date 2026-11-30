import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";

import type { DateRangeModel } from "@/models/report";

import { exportTransactionsService, getTransactionsService } from "@/services/reports";

// keepPreviousData: while a new range loads, keep showing the last one instead of flashing empty.
export const useTransactionsInRange = (range: DateRangeModel, enabled: boolean) =>
  useQuery({
    queryKey: ["transactions", range.from, range.to],
    queryFn: () => getTransactionsService(range),
    enabled,
    placeholderData: keepPreviousData,
  });

export const useExportTransactions = () => useMutation({ mutationFn: exportTransactionsService });
