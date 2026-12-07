import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { DateRangeModel } from "@/models/report";
import { getSummaryService, getTodaysTapsService } from "@/services/merchant";

// Every range shares this prefix, so the live stream refreshes whichever one is showing.
export const summaryQueryKey = ["summary"];
export const todaysTapsQueryKey = ["taps", "today"];

// keepPreviousData: switching period keeps the old numbers up until the new ones arrive.
export const useSummary = (range: DateRangeModel) =>
  useQuery({
    queryKey: [...summaryQueryKey, range.from, range.to],
    queryFn: () => getSummaryService(range),
    placeholderData: keepPreviousData,
  });

export const useTodaysTaps = () => useQuery({ queryKey: todaysTapsQueryKey, queryFn: getTodaysTapsService });
