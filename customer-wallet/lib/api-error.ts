import { isAxiosError } from "axios";

// Turns any thrown error into one sentence we can show the customer.
// Backend messages are written for developers (e.g. Go validation errors),
// so for HTTP errors we show the caller's friendly fallback instead.
export function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    if (!error.response) {
      return "Can't reach M-Tap. Check your connection and try again.";
    }

    if (error.response.status === 429) {
      return "Too many attempts. Please wait a minute and try again.";
    }

    return fallback;
  }

  // Errors thrown by our own code (and the mock layer) already have friendly messages.
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
