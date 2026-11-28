import type { UpdateDailyLimitPayload } from "@/models/customer";

import { mockApi } from "@/lib/mock-api";

// Mock: no spend summary or limit endpoints yet.

export const getSpendSummaryService = () => mockApi.getSpendSummary();

export const updateDailyLimitService = (payload: UpdateDailyLimitPayload) =>
  mockApi.updateDailyLimit(payload.daily_limit_pesewas);
