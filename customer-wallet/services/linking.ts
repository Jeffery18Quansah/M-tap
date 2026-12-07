import type {
  LinkingAttemptModel,
  LinkingStatusModel,
  StartLinkingPayload,
  SubmitLinkingCodePayload,
} from "@/models/linking";

import { LINKING_FEE_PESEWAS } from "@/lib/networks";
import { http } from "@/lib/http";

interface ApiPairingResult {
  reference: string;
  next_action?: string;
}

// Starts the GH₵ 1.00 Paystack charge. The backend charges the network the number's prefix names and
// refuses a chosen network that doesn't match it.
export const startLinkingService = async ({ tag_uid, phone_number, network }: StartLinkingPayload): Promise<LinkingAttemptModel> => {
  const { data } = await http.post<ApiPairingResult>("/tags/initiate-pairing", { tag_uid, phone_number, network });

  return {
    reference: data.reference,
    amount_pesewas: LINKING_FEE_PESEWAS,
    next_action: data.next_action ?? "",
  };
};

// Sends Paystack's SMS code; Paystack then pushes the GH₵ 1.00 prompt to the phone.
export const submitLinkingCodeService = async ({ tag_uid, code }: SubmitLinkingCodePayload): Promise<void> => {
  await http.post("/tags/verify-otp", { tag_uid, otp: code });
};

export const getLinkingStatusService = async (reference: string): Promise<LinkingStatusModel> => {
  const { data } = await http.get<LinkingStatusModel>(`/tags/pairing/${encodeURIComponent(reference)}`);
  return data;
};
