/*
 * MOCK BACKEND — temporary.
 *
 * The live Go backend (see /docs on the API) only exposes initiate-pairing, verify-otp
 * and revoke for customers. This file stands in for endpoints that are not deployed yet:
 * customer login, tag linking (the GH₵ 1.00 Paystack check), token list, freeze, spend limit,
 * transactions and Reverse Tap checkout. Revoke has a live
 * endpoint but goes through here for now (see services/tags.ts). Field names follow the
 * database tables in the master spec.
 *
 * Replace each mock call in services/ with an http call once the endpoint exists,
 * then delete this file.
 */

import type { CheckoutIntentModel, CheckoutStatusModel, ReverseTapPayload } from "@/models/checkout";
import type { TransactionModel, TransactionPageModel } from "@/models/transaction";
import type { LoginCheckModel, SessionModel, SpendSummaryModel } from "@/models/customer";
import type {
  SubmitLinkingCodePayload,
  LinkingAttemptModel,
  StartLinkingPayload,
  LinkingStatusModel,
  LinkingStatus,
} from "@/models/linking";
import type { FreezeTokenPayload, RevokeTokenPayload, TokenModel } from "@/models/token";

import { LINKING_FEE_PESEWAS } from "@/lib/networks";
import { isToday } from "@/lib/dates";

export const DEMO_LOGIN_CODE = "123456";

const SESSION_KEY = "mtap.mock-session";

// ---- Linking demo rules (what to type to try each outcome) ----
// Sign-in: a number ending in 5 has no tag yet (a first-time customer) until it links one.
// Paystack code: 123456 links the tag. 000000 = prompt declined, 111111 = not enough balance,
// 999999 = the prompt is never answered. Any other code is treated as wrong.
// Tags: 04B89DE1207191 is already linked to someone else; 04EE55AA112233 has been revoked.
export const DEMO_PAYSTACK_CODE = "123456";
export const DEMO_NEW_CUSTOMER_HINT = "numbers ending in 5";
const LINKED_NUMBERS_KEY = "mtap.mock-linked-numbers";
const TAG_LINKED_ELSEWHERE = "04B89DE1207191";
const TAG_REVOKED = "04EE55AA112233";
const LINK_APPROVAL_DELAY_MS = 5000;

const codeOutcomes: Record<string, LinkingStatus> = {
  "123456": "LINKED",
  "000000": "DECLINED",
  "111111": "INSUFFICIENT_FUNDS",
  "999999": "TIMED_OUT",
};

interface LinkingAttempt extends StartLinkingPayload {
  outcome: LinkingStatus | null;
  promptSentAt: number | null;
  linkedAt: string | null;
}

// Linking attempts started in this tab: reference -> attempt.
const linkingAttempts = new Map<string, LinkingAttempt>();

function readLinkedNumbers(): string[] {
  const saved = localStorage.getItem(LINKED_NUMBERS_KEY);

  return saved ? (JSON.parse(saved) as string[]) : [];
}

function hasLinkedTag(phone_number: string): boolean {
  return !phone_number.endsWith("5") || readLinkedNumbers().includes(phone_number);
}

function wait(ms = 500) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString();
}

let tokens: TokenModel[] = [
  { tag_uid: "04B91C2A5E6880", token_type: "PVC_CARD", status: "ACTIVE", activated_at: hoursAgo(24 * 40) },
  { tag_uid: "0471D3F8A23C15", token_type: "PHYSICAL_TAG", status: "FROZEN", activated_at: hoursAgo(24 * 12) },
  { tag_uid: "08F4C2A17B3D52", token_type: "VIRTUAL_HCE", status: "ACTIVE", activated_at: hoursAgo(24 * 3) },
];

let dailyLimitPesewas = 50_000;

const merchants = [
  { name: "Legon Canteen", terminal: "POD_001" },
  { name: "Night Market Kiosk", terminal: "POD_014" },
  { name: "Campus Shuttle", terminal: "POD_022" },
  { name: "Unity Hall Store", terminal: "POD_007" },
  { name: "Bush Canteen", terminal: "POD_003" },
];

const amounts = [450, 1200, 2500, 800, 1550, 300, 6000];

// Reverse Tap payments started in this browser tab: tx_id -> when "Pay" was pressed.
const paidCheckouts = new Map<string, { paidAt: number; tag_uid: string }>();

// Pretend the customer approves the MoMo PIN prompt this long after pressing Pay.
const APPROVAL_DELAY_MS = 5000;

// For demos and testing: /pay?tx=demo-decline-... is always declined.
const DEMO_DECLINE_PREFIX = "demo-decline";

const transactions: TransactionModel[] = Array.from({ length: 32 }, (_, index) => {
  const merchant = merchants[index % merchants.length];
  const state = index === 1 ? "PENDING" : index % 9 === 4 ? "DECLINED" : "SETTLED";

  return {
    id: `txn_${1000 + index}`,
    merchant_name: merchant.name,
    terminal_id: merchant.terminal,
    tag_uid: index % 3 === 0 ? tokens[2].tag_uid : tokens[0].tag_uid,
    amount_pesewas: amounts[index % amounts.length],
    settlement_state: state,
    created_at: hoursAgo(index * 5 + (index % 3) * 0.7 + 0.2),
  };
});

export const mockApi = {
  // Customers can only sign in once a tag is linked to their number, so this answers that first.
  async requestLoginOtp(phone_number: string): Promise<LoginCheckModel> {
    await wait();

    return { has_linked_tag: hasLinkedTag(phone_number) };
  },

  async verifyLoginOtp(phone_number: string, otp: string): Promise<SessionModel> {
    await wait();

    if (otp !== DEMO_LOGIN_CODE) {
      throw new Error("That code is incorrect or has expired.");
    }

    const session: SessionModel = { phone_number };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));

    return session;
  },

  async getSession(): Promise<SessionModel | null> {
    const saved = localStorage.getItem(SESSION_KEY);

    return saved ? (JSON.parse(saved) as SessionModel) : null;
  },

  async signOut(): Promise<void> {
    localStorage.removeItem(SESSION_KEY);
  },

  async startLinking(payload: StartLinkingPayload): Promise<LinkingAttemptModel> {
    await wait(900);

    if (payload.tag_uid === TAG_REVOKED) {
      throw new Error("This tag has been switched off and can't be linked. Use a different tag.");
    }
    if (payload.tag_uid === TAG_LINKED_ELSEWHERE) {
      throw new Error("This tag is already linked to another number. A tag can only belong to one number.");
    }
    if (tokens.some((token) => token.tag_uid === payload.tag_uid && token.status !== "REVOKED")) {
      throw new Error("This tag is already linked to your number.");
    }

    const reference = `link_${Date.now().toString(36)}`;
    linkingAttempts.set(reference, { ...payload, outcome: null, promptSentAt: null, linkedAt: null });

    return { reference, amount_pesewas: LINKING_FEE_PESEWAS };
  },

  async submitLinkingCode({ reference, code }: SubmitLinkingCodePayload): Promise<void> {
    await wait(800);

    const attempt = linkingAttempts.get(reference);
    if (!attempt) throw new Error("This linking attempt has expired. Please start again.");

    const outcome = codeOutcomes[code];
    if (!outcome) throw new Error("That code is incorrect. Check the SMS from Paystack and try again.");

    linkingAttempts.set(reference, { ...attempt, outcome, promptSentAt: Date.now() });
  },

  async getLinkingStatus(reference: string): Promise<LinkingStatusModel> {
    await wait(300);

    const attempt = linkingAttempts.get(reference);
    if (!attempt) throw new Error("This linking attempt has expired. Please start again.");

    const isWaiting = !attempt.outcome || !attempt.promptSentAt || Date.now() - attempt.promptSentAt < LINK_APPROVAL_DELAY_MS;
    const status: LinkingStatus = isWaiting ? "AWAITING_APPROVAL" : (attempt.outcome as LinkingStatus);

    // First time we see it linked: save the tag and number, and sign a first-time customer in.
    if (status === "LINKED" && !attempt.linkedAt) {
      const linkedAt = new Date().toISOString();
      linkingAttempts.set(reference, { ...attempt, linkedAt });
      mockApi.recordActivatedToken(attempt.tag_uid, linkedAt);
      localStorage.setItem(LINKED_NUMBERS_KEY, JSON.stringify([...readLinkedNumbers(), attempt.phone_number]));

      if (!localStorage.getItem(SESSION_KEY)) {
        const session: SessionModel = { phone_number: attempt.phone_number, network: attempt.network };
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      }
    }

    return { reference, status, tag_uid: attempt.tag_uid, linked_at: linkingAttempts.get(reference)?.linkedAt ?? null };
  },

  async getTokens(): Promise<TokenModel[]> {
    await wait();

    return [...tokens];
  },

  // Called when a tag is linked, so the new token shows in the mock card list.
  // The backend doesn't say what kind of token it is yet, so it's added as a sticker.
  recordActivatedToken(tag_uid: string, activated_at: string) {
    tokens = [
      { tag_uid, token_type: "PHYSICAL_TAG", status: "ACTIVE", activated_at },
      ...tokens.filter((token) => token.tag_uid !== tag_uid),
    ];
  },

  async setTokenFrozen({ tag_uid, frozen }: FreezeTokenPayload): Promise<TokenModel> {
    await wait();

    return updateTokenStatus(tag_uid, frozen ? "FROZEN" : "ACTIVE");
  },

  async revokeToken({ tag_uid }: RevokeTokenPayload): Promise<TokenModel> {
    await wait();

    return updateTokenStatus(tag_uid, "REVOKED");
  },

  async getSpendSummary(): Promise<SpendSummaryModel> {
    await wait();

    const spentToday = transactions
      .filter((item) => item.settlement_state === "SETTLED" && isToday(item.created_at))
      .reduce((total, item) => total + item.amount_pesewas, 0);

    return { spent_today_pesewas: spentToday, daily_limit_pesewas: dailyLimitPesewas };
  },

  async updateDailyLimit(daily_limit_pesewas: number): Promise<SpendSummaryModel> {
    await wait();
    dailyLimitPesewas = daily_limit_pesewas;

    return this.getSpendSummary();
  },

  async getTransactions(cursor: string | null, limit: number): Promise<TransactionPageModel> {
    await wait();

    const start = cursor ? Number(cursor) : 0;
    const end = start + limit;

    return {
      items: transactions.slice(start, end),
      next_cursor: end < transactions.length ? String(end) : null,
    };
  },

  async getCheckoutIntent(tx_id: string): Promise<CheckoutIntentModel> {
    await wait(700);

    return { tx_id, merchant_name: "Legon Canteen", terminal_id: "POD_001", amount_pesewas: 2500 };
  },

  async payReverseTap({ tx_id, tag_uid }: ReverseTapPayload): Promise<void> {
    await wait(800);
    paidCheckouts.set(tx_id, { paidAt: Date.now(), tag_uid });
  },

  async getCheckoutStatus(tx_id: string): Promise<CheckoutStatusModel> {
    await wait(300);

    const checkout = paidCheckouts.get(tx_id);
    if (!checkout || Date.now() - checkout.paidAt < APPROVAL_DELAY_MS) {
      return { tx_id, settlement_state: "PENDING" };
    }

    const settlement_state = tx_id.startsWith(DEMO_DECLINE_PREFIX) ? "DECLINED" : "SETTLED";

    // Record the payment once, so it shows in Activity and counts towards today's spending.
    if (!transactions.some((item) => item.id === tx_id)) {
      transactions.unshift({
        id: tx_id,
        merchant_name: "Legon Canteen",
        terminal_id: "POD_001",
        tag_uid: checkout.tag_uid,
        amount_pesewas: 2500,
        settlement_state,
        created_at: new Date().toISOString(),
      });
    }

    return { tx_id, settlement_state };
  },
};

function updateTokenStatus(tag_uid: string, status: TokenModel["status"]): TokenModel {
  const token = tokens.find((item) => item.tag_uid === tag_uid);

  if (!token) {
    throw new Error("We couldn't find that card.");
  }

  const updated = { ...token, status };
  tokens = tokens.map((item) => (item.tag_uid === tag_uid ? updated : item));

  return updated;
}
