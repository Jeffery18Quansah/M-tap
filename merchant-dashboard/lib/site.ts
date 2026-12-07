// The M-Tap website. The logo on the sign-in pages links here, and so do the terms and privacy links.
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mtap.boronlabs.app";

// How shops reach M-Tap.
export const supportPhone = { display: "054 600 7121", href: "tel:+233546007121" };

// How shops email M-Tap. Each link opens the mail app with a subject and a short form already written.
export const supportEmail = "boronlabs.world@gmail.com";

export type SupportTopic = "pod" | "review" | "help";

export function supportMailto(topic: SupportTopic, shopName?: string | null): string {
  const shop = shopName?.trim() ?? "";
  const templates: Record<SupportTopic, { subject: string; lines: string[] }> = {
    pod: {
      subject: shop ? `${shop}: I'd like another pod` : "I'd like an M-Tap pod",
      lines: [`Shop name: ${shop}`, "How many pods: ", "Where they'll go: ", "Phone number: "],
    },
    review: {
      subject: shop ? `${shop}: about our shop's review` : "About our shop's review",
      lines: [`Shop name: ${shop}`, "Phone number: ", "Question: "],
    },
    help: {
      subject: shop ? `${shop}: I need help with M-Tap` : "I need help with M-Tap",
      lines: [`Shop name: ${shop}`, "Phone number: ", "What happened: "],
    },
  };
  const { subject, lines } = templates[topic];
  const body = ["Hello M-Tap team,", "", ...lines, "", "Thank you,"].join("\n");

  return `mailto:${supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
