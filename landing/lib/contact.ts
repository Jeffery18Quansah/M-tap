import { company } from "@/lib/company";

// Emails people can send us with one tap. Each opens the visitor's mail app with a subject and a
// short form already written, so they only fill in the blanks.
export type ContactTopic = "pod" | "bulk" | "card" | "general";

const templates: Record<ContactTopic, { subject: string; body: string }> = {
  pod: {
    subject: "I'd like an M-Tap pod for my shop",
    body: [
      "Hello M-Tap team,",
      "",
      "I'd like a pod at my counter.",
      "",
      "Shop name: ",
      "Where the shop is: ",
      "What we sell: ",
      "Phone number: ",
      "Plan I'm interested in (Rent, Pay as you go or Buy): ",
      "",
      "Thank you,",
    ].join("\n"),
  },
  bulk: {
    subject: "Buying M-Tap cards in bulk",
    body: [
      "Hello M-Tap team,",
      "",
      "We'd like to buy M-Tap cards for our customers or members.",
      "",
      "Organisation: ",
      "How many cards: ",
      "Where we are: ",
      "Phone number: ",
      "",
      "Thank you,",
    ].join("\n"),
  },
  card: {
    subject: "Help with my M-Tap card",
    body: [
      "Hello M-Tap team,",
      "",
      "I need help with my card.",
      "",
      "Card ID (printed on the packaging): ",
      "Phone number: ",
      "What happened: ",
      "",
      "Thank you,",
    ].join("\n"),
  },
  general: {
    subject: "A question about M-Tap",
    body: ["Hello M-Tap team,", "", "", "", "Thank you,"].join("\n"),
  },
};

export function contactMailto(topic: ContactTopic = "general"): string {
  const { subject, body } = templates[topic];

  return `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
