import type {
  ProfileModel,
  SpendingHistoryModel,
  SpendSummaryModel,
  UpdateDailyLimitPayload,
  UpdateProfilePayload,
} from "@/models/customer";

import { http } from "@/lib/http";

interface ApiProfile {
  full_name?: string;
  preferred_name?: string;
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

// GET /customer/spending: paid-tap totals for each of the last `days` days (at most 90), today included.
export const getSpendingHistoryService = async (days = 30): Promise<SpendingHistoryModel> => {
  const { data } = await http.get<SpendingHistoryModel>("/customer/spending", { params: { days } });
  return data;
};

export const updateDailyLimitService = async (payload: UpdateDailyLimitPayload): Promise<SpendSummaryModel> => {
  const { data } = await http.patch<ApiProfile>("/customer/spend-limit", payload);
  return toSummary(data);
};

const toProfile = (profile: ApiProfile): ProfileModel => ({
  full_name: profile.full_name ?? "",
  preferred_name: profile.preferred_name ?? "",
});

export const getProfileService = async (): Promise<ProfileModel> => {
  const { data } = await http.get<ApiProfile>("/customer/me");
  return toProfile(data);
};

export const updateProfileService = async (payload: UpdateProfilePayload): Promise<ProfileModel> => {
  const { data } = await http.patch<ApiProfile>("/customer/profile", payload);
  return toProfile(data);
};
