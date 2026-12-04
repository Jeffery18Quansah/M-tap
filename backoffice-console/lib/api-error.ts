import { isAxiosError } from "axios";

// Backend messages are written for developers (e.g. Go validation errors), so we only show the ones
// listed here, reworded for staff. Everything else falls back to the caller's friendly message.
const knownServerMessages: { pattern: RegExp; message: string }[] = [
  { pattern: /invalid backoffice credentials/i, message: "That email and password don't match a staff account." },
  { pattern: /admin account is disabled/i, message: "This staff account is disabled. Ask an administrator." },
  { pattern: /too many incorrect codes/i, message: "Too many incorrect codes. Sign in again to get a fresh check." },
  { pattern: /mfa challenge expired/i, message: "The sign-in took too long. Enter your email and password again." },
  { pattern: /invalid 6-digit authenticator code/i, message: "That code didn't work. Use the newest code in your authenticator app." },
  { pattern: /merchant_code may already exist/i, message: "That merchant code is already taken." },
  { pattern: /already registered to another merchant/i, message: "That owner's number already belongs to another business." },
  { pattern: /account verification failed/i, message: "Paystack couldn't verify that MoMo number. Check it and the network." },
  { pattern: /subaccount provisioning failed/i, message: "Paystack couldn't set up the merchant's payout account. Try again shortly." },
  { pattern: /valid ghanaian contact|invalid momo settlement/i, message: "Enter a valid Ghana mobile number." },
  { pattern: /only be provisioned for an active merchant/i, message: "This merchant isn't active, so it can't have terminals." },
  { pattern: /failed to provision terminal/i, message: "That terminal identifier or MAC address is already in use." },
  { pattern: /use the kyc review/i, message: "Approve or reject this merchant's KYC first." },
  { pattern: /not awaiting a kyc review/i, message: "This merchant's KYC was already reviewed. Refresh the page." },
  { pattern: /reason is required/i, message: "Write a reason; it's saved to the audit log." },
  { pattern: /permanently revoked tokens cannot be unfrozen/i, message: "This tag was revoked for good and can't be unfrozen." },
  { pattern: /csv file contained no token rows/i, message: "That file has no UIDs in it." },
];

function serverMessage(data: unknown): string | null {
  if (data && typeof data === "object" && "message" in data && typeof data.message === "string") {
    return data.message;
  }
  return null;
}

// Turns any thrown error into one sentence we can show staff.
export function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    if (!error.response) {
      return "Can't reach M-Tap. Check your connection (and the VPN) and try again.";
    }

    if (error.response.status === 429) {
      return "Too many attempts. Please wait a minute and try again.";
    }

    if (error.response.status === 403) {
      return "Your account isn't allowed to do this, or this network isn't on the staff allowlist.";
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
