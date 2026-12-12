import { isAxiosError } from "axios";

// Backend messages are written for developers (e.g. Go validation errors), so we only show the ones
// listed here, reworded for customers. Everything else falls back to the caller's friendly message.
const knownServerMessages: { pattern: RegExp; message: string }[] = [
  { pattern: /too many incorrect codes/i, message: "Too many incorrect codes. Wait 15 minutes, then request a new code." },
  { pattern: /please wait (\d+) seconds/i, message: "A code was just sent. Please wait a few seconds before asking for another." },
  { pattern: /already paired to an active subscriber/i, message: "This card is already linked to another number. A card can only belong to one number." },
  { pattern: /permanently revoked/i, message: "This card has been switched off and can't be linked. Use a different card." },
  { pattern: /token is frozen/i, message: "This card is frozen. Unfreeze it from the wallet it belongs to, or contact support." },
  { pattern: /don't recognise this card/i, message: "We don't recognise this card. Check the code printed under the QR code on the packaging." },
  { pattern: /cancelled and can't be linked/i, message: "This card has been switched off and can't be linked. Use a different card." },
  { pattern: /card is frozen/i, message: "This card is frozen. Unfreeze it from the wallet it belongs to, or contact support." },
  { pattern: /already sent a GH₵ 1\.00 prompt/i, message: "We already sent a GH₵ 1.00 prompt to this number. Approve it on your phone, or try again in a few minutes." },
  { pattern: /unrecognized packaging code/i, message: "We don't recognise that code. Check the code printed on the packaging." },
  { pattern: /pairing session expired|never initiated/i, message: "This linking attempt has expired. Please start again." },
  { pattern: /daily spending limit/i, message: "This payment would go over your daily spending limit." },
  { pattern: /customer account is (blocked|suspended)/i, message: "Your account is on hold. Please contact M-Tap support." },
  { pattern: /no longer open|has expired/i, message: "This payment has expired. Tap the counter pod again to start a new one." },
];

function serverMessage(data: unknown): string | null {
  if (data && typeof data === "object" && "message" in data && typeof data.message === "string") {
    return data.message;
  }
  return null;
}

// Turns any thrown error into one sentence we can show the customer.
export function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    if (!error.response) {
      return "Can't reach M-Tap. Check your connection and try again.";
    }

    if (error.response.status === 429) {
      return "Too many attempts. Please wait a minute and try again.";
    }

    const message = serverMessage(error.response.data);
    const known = message ? knownServerMessages.find((item) => item.pattern.test(message)) : undefined;

    if (message && /numbers are on .+ Choose/i.test(message)) return `${message}.`; // written for customers
    return known?.message ?? fallback;
  }

  // Errors thrown by our own code already have friendly messages.
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
