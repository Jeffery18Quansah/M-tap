/*
 * MOCK BACKEND — temporary.
 *
 * The live Go backend (see /docs on the API) only exposes initiate-pairing, verify-otp
 * and revoke for customers. This file stands in for endpoints that are not deployed yet:
 * customer login, token list, freeze, spend limit, transactions and Reverse Tap checkout. Revoke has a live
 * endpoint but goes through here for now (see services/tags.ts). Field names follow the
 * database tables in the master spec.
 *
 * Replace each mock call in services/ with an http call once the endpoint exists,
 * then delete this file.
 */

import type { CheckoutIntentModel, CheckoutStatusModel, ReverseTapPayload } from "@/models/checkout";
import type { TransactionModel, TransactionPageModel } from "@/models/transaction";
import type { SessionModel, SpendSummaryModel } from "@/models/customer";
import type { FreezeTokenPayload, RevokeTokenPayload, TokenModel } from "@/models/token";

import { isToday } from "@/lib/dates";

export const DEMO_LOGIN_CODE = "123456";

const SESSION_KEY = "mtap.mock-session";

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
  async requestLoginOtp(): Promise<void> {
    await wait();
  },

  async verifyLoginOtp(phone_number: string, otp: string): Promise<SessionModel> {
    await wait();

    if (otp !== DEMO_LOGIN_CODE) {
      throw new Error("That code is incorrect or has expired.");
    }

    const session = { phone_number };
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

  async getTokens(): Promise<TokenModel[]> {
    await wait();

    return [...tokens];
  },

  // Called after a real verify-otp succeeds, so the new token shows in the mock card list.
  // The backend doesn't say what kind of token it was yet, so it's added as a sticker.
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
