import { isAxiosError } from "axios";

// Backend messages are written for developers (e.g. Go validation errors), so we only show the ones
// listed here, reworded for merchants. Everything else falls back to the caller's friendly message.
const knownServerMessages: { pattern: RegExp; message: string }[] = [
  { pattern: /too many incorrect codes/i, message: "Too many incorrect codes. Wait 15 minutes, then request a new code." },
  { pattern: /please wait (\d+) seconds/i, message: "A code was just sent. Please wait a few seconds before asking for another." },
  { pattern: /otp expired or was never requested/i, message: "This code has expired. Request a new one." },
  { pattern: /invalid otp code|invalid 6-digit settlement/i, message: "That code didn't work. Check it and try again." },
  { pattern: /operator account is suspended|merchant account unavailable/i, message: "This account is on hold. Please contact M-Tap support." },
  { pattern: /invalid or already claimed terminal pairing code/i, message: "That code is wrong or was already used. Check the code on the device." },
  { pattern: /already registered/i, message: "This email or phone number is already registered. Sign in instead, or use different details." },
  { pattern: /email must be a valid/i, message: "Enter a valid email address." },
  { pattern: /too many otp requests from this ip/i, message: "Too many sign-ups from this connection. Please try again in an hour." },
  { pattern: /account name verification failed|resolve/i, message: "We couldn't find that account. Check the number and the provider." },
];

function serverMessage(data: unknown): string | null {
  if (data && typeof data === "object" && "message" in data && typeof data.message === "string") {
    return data.message;
  }
  return null;
}

// Turns any thrown error into one sentence we can show the merchant.
export function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    if (!error.response) {
      return "Can't reach M-Tap. Check your connection and try again.";
    }

    if (error.response.status === 429) {
      return "Too many attempts. Please wait a minute and try again.";
    }

    if (error.response.status === 403) {
      return "Your role can't do this. Ask the business owner.";
    }

    const message = serverMessage(error.response.data);
    const known = message ? knownServerMessages.find((item) => item.pattern.test(message)) : undefined;

    return known?.message ?? fallback;
  }

  // Errors thrown by our own code already have friendly messages.
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
