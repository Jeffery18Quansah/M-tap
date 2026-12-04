// Linking a card or sticker to a mobile money number. A one-off, non-refundable GH₵ 1.00 charge through
// Paystack proves the number belongs to the customer. Backed by POST /tags/initiate-pairing,
// POST /tags/verify-otp and GET /tags/pairing/:reference (see lib/linking.ts).

export type MomoNetwork = "MTN" | "TELECEL" | "AT";

// Step 1: start the GH₵ 1.00 charge. Paystack texts the customer a code.
export interface StartLinkingPayload {
  tag_uid: string;
  phone_number: string;
  network: MomoNetwork;
}

export interface LinkingAttemptModel {
  reference: string;
  amount_pesewas: number;
  // "send_otp" means Paystack texted a code first (first-time MTN numbers); otherwise the
  // GH₵ 1.00 prompt goes straight to the phone and the code step is skipped.
  next_action: string;
}

// Step 2: send Paystack's code. Paystack then pushes the GH₵ 1.00 USSD prompt to the phone.
export interface SubmitLinkingCodePayload {
  tag_uid: string;
  code: string;
}

// Step 3: wait for the customer to approve the prompt with their PIN.
export type LinkingStatus = "AWAITING_APPROVAL" | "LINKED" | "DECLINED" | "INSUFFICIENT_FUNDS" | "TIMED_OUT";

export interface LinkingStatusModel {
  reference: string;
  status: LinkingStatus;
  tag_uid: string;
  linked_at: string | null;
}
