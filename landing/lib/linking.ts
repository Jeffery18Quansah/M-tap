/*
 * Linking a card or sticker to a mobile money number, through the M-Tap backend.
 *
 * Requests go to /api/v1/* on this site; next.config.ts forwards them to the Go backend
 * (MTAP_API_BASE_URL), the same way the Customer Wallet does.
 *
 *   POST /tags/check              whether a card ID is one M-Tap made and can be linked
 *   POST /tags/initiate-pairing   starts the GH₵ 1.00 Paystack verification charge
 *   POST /tags/verify-otp         sends Paystack's SMS code (first-time MTN numbers only)
 *   GET  /tags/pairing/:reference whether the customer approved the prompt
 */

import type {
  LinkingAttemptModel,
  LinkingStatusModel,
  StartLinkingPayload,
  SubmitLinkingCodePayload,
} from "@/models/linking";

import { LINKING_FEE_PESEWAS } from "@/lib/networks";

const API_BASE = "/api/v1";

// Backend messages are written for developers, so only these are shown, reworded for customers.
const knownServerMessages: { pattern: RegExp; message: string }[] = [
  { pattern: /too many incorrect codes/i, message: "Too many incorrect codes. Wait 15 minutes, then start again." },
  { pattern: /please wait (\d+) seconds/i, message: "A code was just sent. Please wait a few seconds before asking for another." },
  {
    pattern: /already paired to an active subscriber/i,
    message: "This card is already linked to another number. A card can only belong to one number.",
  },
  { pattern: /permanently revoked/i, message: "This card has been switched off and can't be linked. Use a different card." },
  { pattern: /cancelled and can't be linked/i, message: "This card has been switched off and can't be linked. Use a different card." },
  { pattern: /card is frozen/i, message: "This card is frozen. Unfreeze it from the M-Tap Wallet it belongs to, or contact support." },
  {
    pattern: /already sent a GH₵ 1\.00 prompt/i,
    message: "We already sent a GH₵ 1.00 prompt to this number. Approve it on your phone, or try again in a few minutes.",
  },
  { pattern: /token is frozen/i, message: "This card is frozen. Unfreeze it from the M-Tap Wallet it belongs to, or contact support." },
  { pattern: /recognise|unrecognized|not found|does not exist/i, message: "We don't recognise this card. Check the ID printed on the packaging, or call us." },
  { pattern: /pairing session expired|never initiated/i, message: "This linking attempt has expired. Please start again." },
  { pattern: /invalid.*otp|incorrect.*code|otp.*invalid/i, message: "That code is incorrect. Check the SMS from Paystack and try again." },
  { pattern: /numbers are on .+ Choose/i, message: "" }, // already written for customers: shown as sent
  { pattern: /phone|msisdn/i, message: "Check the mobile money number and try again." },
];

class LinkingError extends Error {
  constructor(
    message: string,
    readonly status = 0,
    readonly code = "",
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit | undefined, fallback: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
      cache: "no-store",
    });
  } catch {
    throw new LinkingError("Can't reach M-Tap. Check your connection and try again.");
  }

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 429) throw new LinkingError("Too many attempts. Please wait a minute and try again.");

    const message =
      body && typeof body === "object" && "message" in body && typeof body.message === "string" ? body.message : "";
    const known = message ? knownServerMessages.find((item) => item.pattern.test(message)) : undefined;
    const code = body && typeof body === "object" && "error" in body && typeof body.error === "string" ? body.error : "";
    throw new LinkingError(known ? known.message || `${message}.` : fallback, response.status, code);
  }

  return body as T;
}

// Checks a typed or scanned card is one M-Tap made and can be linked, before any number or payment.
// Returns the card ID as the backend writes it.
export async function checkTag(tag_uid: string): Promise<string> {
  try {
    const data = await request<{ tag_uid: string }>(
      "/tags/check",
      { method: "POST", body: JSON.stringify({ tag_uid }) },
      "We couldn't check that card. Please try again.",
    );
    return data.tag_uid;
  } catch (error) {
    // A backend from before this check answers a bare 404: carry on, since starting the link refuses a bad card too.
    if (error instanceof LinkingError && error.status === 404 && error.code !== "TAG_NOT_FOUND") return tag_uid;
    throw error;
  }
}

// Starts the GH₵ 1.00 charge. The backend charges the network the number's prefix names and refuses
// a chosen network that doesn't match it.
export async function startLinking({ tag_uid, phone_number, network }: StartLinkingPayload): Promise<LinkingAttemptModel> {
  const data = await request<{ reference: string; next_action?: string }>(
    "/tags/initiate-pairing",
    { method: "POST", body: JSON.stringify({ tag_uid, phone_number, network }) },
    "We couldn't start the GH₵ 1.00 payment. Please try again.",
  );

  return { reference: data.reference, amount_pesewas: LINKING_FEE_PESEWAS, next_action: data.next_action ?? "" };
}

// Sends Paystack's SMS code; Paystack then pushes the GH₵ 1.00 prompt to the phone.
export async function submitLinkingCode({ tag_uid, code }: SubmitLinkingCodePayload): Promise<void> {
  await request<unknown>(
    "/tags/verify-otp",
    { method: "POST", body: JSON.stringify({ tag_uid, otp: code }) },
    "That code didn't work. Please try again.",
  );
}

export async function getLinkingStatus(reference: string): Promise<LinkingStatusModel> {
  return request<LinkingStatusModel>(
    `/tags/pairing/${encodeURIComponent(reference)}`,
    undefined,
    "We couldn't check the payment.",
  );
}
