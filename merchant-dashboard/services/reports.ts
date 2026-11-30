import type { DateRangeModel } from "@/models/report";

import { mockApi } from "@/lib/mock-api";

// Mock: the spec has no "transactions for a date range" endpoint yet; Reports needs one
// to show totals and a preview before downloading.
export const getTransactionsService = (range: DateRangeModel) => mockApi.getTransactions(range);

// Mock: spec lists GET /api/v1/merchant/transactions/export, not deployed yet.
// The real version will be roughly:
//   http.get("/merchant/transactions/export", { params: range, responseType: "blob" }).then((res) => res.data)
export const exportTransactionsService = (range: DateRangeModel) => mockApi.exportTransactions(range);
