/*
 * MOCK — linking a tag with the GH₵ 1.00 Paystack check.
 *
 * The backend endpoints for this flow don't exist yet. These functions stand in for them,
 * using the same demo rules as the Customer Wallet. Swap each one for a real call when they ship.
 *
 * Demo rules:
 * - Paystack code 123456 links the tag. 000000 = prompt declined, 111111 = not enough balance,
 *   999999 = the prompt is never answered. Any other code is treated as wrong.
 * - Tag 04B89DE1207191 is already linked to someone else; 04EE55AA112233 has been revoked.
 */

import type {
  SubmitLinkingCodePayload,
  LinkingAttemptModel,
  StartLinkingPayload,
  LinkingStatusModel,
  LinkingStatus,
} from "@/models/linking";

import { LINKING_FEE_PESEWAS } from "@/lib/networks";

export const DEMO_TAG_UID = "04A38CF2196880";
export const DEMO_PAYSTACK_CODE = "123456";

const TAG_LINKED_ELSEWHERE = "04B89DE1207191";
const TAG_REVOKED = "04EE55AA112233";
const APPROVAL_DELAY_MS = 5000;

const codeOutcomes: Record<string, LinkingStatus> = {
  "123456": "LINKED",
  "000000": "DECLINED",
  "111111": "INSUFFICIENT_FUNDS",
  "999999": "TIMED_OUT",
};

interface Attempt extends StartLinkingPayload {
  outcome: LinkingStatus | null;
  promptSentAt: number | null;
  linkedAt: string | null;
}

const attempts = new Map<string, Attempt>();
const linkedTags = new Set<string>();

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function startLinking(payload: StartLinkingPayload): Promise<LinkingAttemptModel> {
  return wait(900).then(() => {
    if (payload.tag_uid === TAG_REVOKED) {
      throw new Error("This tag has been switched off and can't be linked. Use a different tag.");
    }
    if (payload.tag_uid === TAG_LINKED_ELSEWHERE || linkedTags.has(payload.tag_uid)) {
      throw new Error("This tag is already linked to a number. A tag can only belong to one number.");
    }

    const reference = `link_${Date.now().toString(36)}`;
    attempts.set(reference, { ...payload, outcome: null, promptSentAt: null, linkedAt: null });

    return { reference, amount_pesewas: LINKING_FEE_PESEWAS };
  });
}

export function submitLinkingCode({ reference, code }: SubmitLinkingCodePayload): Promise<void> {
  return wait(800).then(() => {
    const attempt = attempts.get(reference);
    if (!attempt) throw new Error("This linking attempt has expired. Please start again.");

    const outcome = codeOutcomes[code];
    if (!outcome) throw new Error("That code is incorrect. Check the SMS from Paystack and try again.");

    attempts.set(reference, { ...attempt, outcome, promptSentAt: Date.now() });
  });
}

export function getLinkingStatus(reference: string): Promise<LinkingStatusModel> {
  return wait(300).then(() => {
    const attempt = attempts.get(reference);
    if (!attempt) throw new Error("This linking attempt has expired. Please start again.");

    const isWaiting = !attempt.outcome || !attempt.promptSentAt || Date.now() - attempt.promptSentAt < APPROVAL_DELAY_MS;
    const status: LinkingStatus = isWaiting ? "AWAITING_APPROVAL" : (attempt.outcome as LinkingStatus);

    if (status === "LINKED" && !attempt.linkedAt) {
      attempts.set(reference, { ...attempt, linkedAt: new Date().toISOString() });
      linkedTags.add(attempt.tag_uid);
    }

    return { reference, status, tag_uid: attempt.tag_uid, linked_at: attempts.get(reference)?.linkedAt ?? null };
  });
}
