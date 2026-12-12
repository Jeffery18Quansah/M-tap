import type {
  LinkingAttemptModel,
  LinkingStatusModel,
  StartLinkingPayload,
  SubmitLinkingCodePayload,
} from "@/models/linking";

import { LINKING_FEE_PESEWAS } from "@/lib/networks";
import { isAxiosError } from "axios";

import { normaliseUid } from "@/lib/token";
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

// Checks a typed or scanned card is one M-Tap made and can be linked, before any number or payment.
// Returns the card ID as the backend writes it.
export const checkTagService = async (tag_uid: string): Promise<string> => {
  try {
    const { data } = await http.post<{ tag_uid: string }>("/tags/check", { tag_uid });
    return data.tag_uid;
  } catch (error) {
    // A backend from before this check answers a bare 404: carry on, since starting the link refuses a bad card too.
    const code = isAxiosError(error) ? (error.response?.data as { error?: string } | undefined)?.error : undefined;
    if (isAxiosError(error) && error.response?.status === 404 && code !== "TAG_NOT_FOUND") return normaliseUid(tag_uid);
    throw error;
  }
};

export const getLinkingStatusService = async (reference: string): Promise<LinkingStatusModel> => {
  const { data } = await http.get<LinkingStatusModel>(`/tags/pairing/${encodeURIComponent(reference)}`);
  return data;
};
