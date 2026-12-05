import type { CheckoutIntentModel, CheckoutStatusModel, ReverseTapPayload } from "@/models/checkout";
import type { SettlementState } from "@/models/transaction";

import { http } from "@/lib/http";

interface ApiIntent {
  tx_id: string;
  terminal_identifier?: string;
  merchant_name?: string;
  amount_pesewas: number;
  status: CheckoutIntentModel["status"];
}

const getIntent = async (txId: string) =>
  (await http.get<ApiIntent>(`/checkout/reverse-tap/${encodeURIComponent(txId)}`)).data;

export const getCheckoutIntentService = async (txId: string): Promise<CheckoutIntentModel> => {
  const intent = await getIntent(txId);

  return {
    tx_id: intent.tx_id,
    status: intent.status,
    merchant_name: intent.merchant_name ?? "",
    terminal_id: intent.terminal_identifier ?? "",
    amount_pesewas: intent.amount_pesewas,
  };
};

// Returns the id of the payment it started, which is what we poll for the result.
export const payReverseTapService = async ({ tx_id, tag_uid }: ReverseTapPayload): Promise<string> => {
  const { data } = await http.post<{ transaction_id: string }>("/checkout/reverse-tap", { tx_id, virtual_token: tag_uid });
  return data.transaction_id;
};

export const getCheckoutStatusService = async (transactionId: string): Promise<CheckoutStatusModel> => {
  const { data } = await http.get<{ status: SettlementState }>(
    `/checkout/transactions/${encodeURIComponent(transactionId)}/status`,
  );
  return { tx_id: transactionId, settlement_state: data.status };
};
