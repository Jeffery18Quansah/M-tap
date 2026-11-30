import { useQuery } from "@tanstack/react-query";

import { getSummaryService, getTodaysTapsService } from "@/services/merchant";

export const summaryQueryKey = ["summary"];
export const todaysTapsQueryKey = ["taps", "today"];

export const useSummary = () => useQuery({ queryKey: summaryQueryKey, queryFn: getSummaryService });

export const useTodaysTaps = () => useQuery({ queryKey: todaysTapsQueryKey, queryFn: getTodaysTapsService });
