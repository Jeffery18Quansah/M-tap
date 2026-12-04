import type { SpendSummaryModel, UpdateDailyLimitPayload } from "@/models/customer";

import { http } from "@/lib/http";

interface ApiProfile {
  daily_limit_pesewas: number;
  spent_today_pesewas: number;
}

const toSummary = (profile: ApiProfile): SpendSummaryModel => ({
  spent_today_pesewas: profile.spent_today_pesewas,
  daily_limit_pesewas: profile.daily_limit_pesewas,
});

export const getSpendSummaryService = async (): Promise<SpendSummaryModel> => {
  const { data } = await http.get<ApiProfile>("/customer/me");
  return toSummary(data);
};

export const updateDailyLimitService = async (payload: UpdateDailyLimitPayload): Promise<SpendSummaryModel> => {
  const { data } = await http.patch<ApiProfile>("/customer/spend-limit", payload);
  return toSummary(data);
};
