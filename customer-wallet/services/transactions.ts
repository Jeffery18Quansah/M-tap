import type { TransactionModel, TransactionPageModel } from "@/models/transaction";

import { http } from "@/lib/http";

interface ApiReceipt {
  id: string;
  merchant_name: string;
  tag_uid: string;
  amount_pesewas: number;
  settlement_state: TransactionModel["settlement_state"];
  created_at: string;
}

interface ApiReceiptPage {
  items: ApiReceipt[];
  total_count: number;
  page: number;
  limit: number;
}

// The backend pages by number; the wallet's cursor is simply the next page number.
export const getTransactionsService = async (cursor: string | null, limit: number): Promise<TransactionPageModel> => {
  const page = cursor ? Number(cursor) : 1;
  const { data } = await http.get<ApiReceiptPage>("/customer/transactions", { params: { page, limit } });

  return {
    items: data.items.map((item) => ({
      id: item.id,
      merchant_name: item.merchant_name,
      tag_uid: item.tag_uid,
      amount_pesewas: item.amount_pesewas,
      settlement_state: item.settlement_state,
      created_at: item.created_at,
    })),
    next_cursor: page * limit < data.total_count ? String(page + 1) : null,
  };
};
