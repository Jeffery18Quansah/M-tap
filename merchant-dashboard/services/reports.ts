import type { DateRangeModel } from "@/models/report";

import { getAllTransactions } from "@/services/merchant";
import { http } from "@/lib/http";

// Reports shows totals and a preview for the range before downloading.
export const getTransactionsService = (range: DateRangeModel) => getAllTransactions(range);

// The reconciliation CSV, built by the backend (owners and managers only).
export const exportTransactionsService = async (range: DateRangeModel): Promise<Blob> => {
  const { data } = await http.get<Blob>("/merchant/transactions/export", {
    params: { from: range.from, to: range.to, status: "ALL" },
    responseType: "blob",
  });
  return data;
};
