import { mockApi } from "@/lib/mock-api";

// Mock: spec lists GET /api/v1/customer/transactions, but it is not deployed yet.
export const getTransactionsService = (cursor: string | null, limit: number) =>
  mockApi.getTransactions(cursor, limit);
