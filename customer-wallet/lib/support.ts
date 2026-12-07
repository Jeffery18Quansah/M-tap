import { formatLocalPhone } from "@/lib/phone";

// How customers email M-Tap. The link opens the mail app with a subject and a short form already
// written, with the customer's number filled in so we can find their account.
export const supportEmail = "boronlabs.world@gmail.com";

export function supportMailto(phoneNumber?: string | null): string {
  const phone = phoneNumber ? formatLocalPhone(phoneNumber) : "";
  const body = [
    "Hello M-Tap team,",
    "",
    "I need help with M-Tap.",
    "",
    `My number: ${phone}`,
    "Card ID (if it's about a card): ",
    "What happened: ",
    "",
    "Thank you,",
  ].join("\n");

  return `mailto:${supportEmail}?subject=${encodeURIComponent("Help with my M-Tap Wallet")}&body=${encodeURIComponent(body)}`;
}
