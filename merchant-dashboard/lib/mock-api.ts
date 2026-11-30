/*
 * MOCK BACKEND — temporary.
 *
 * None of the merchant endpoints in the spec are deployed yet (/merchant/summary,
 * /merchant/stream, /merchant/terminals, /merchant/transactions/export), and there is
 * no merchant login, terminal pairing, or "transactions for a date range" endpoint.
 * Payout setup (Paystack subaccount) is a placeholder until the live Paystack integration. This file stands in for them so the dashboard can be
 * built and demoed. Field names follow the master spec where it names them.
 *
 * Replace each mock call in services/ with a real call once the endpoint exists,
 * then delete this file.
 */

import type {
  ResolvedPayoutAccountModel,
  CreateSubaccountPayload,
  ResolvePayoutPayload,
  PayoutAccountModel,
} from "@/models/payout";
import type {
  SetTerminalPausedPayload,
  UnpairTerminalPayload,
  PairTerminalPayload,
  TerminalModel,
} from "@/models/terminal";
import type { DateRangeModel } from "@/models/report";

import { providerName } from "@/lib/payout-providers";
import { buildCsv } from "@/lib/csv";
import type { MobileNetwork, TapModel, TapStreamEvent } from "@/models/tap";
import type { MerchantSummaryModel, SessionModel } from "@/models/merchant";

export const DEMO_LOGIN_CODE = "123456";

const SESSION_KEY = "mtap.merchant.mock-session";
// Kept separately from the sign-in, so payouts stay set up after signing out (like a real account).
const PAYOUT_KEY = "mtap.merchant.mock-payout-account";

function withPayoutAccount(phone_number: string): SessionModel {
  const savedPayout = localStorage.getItem(PAYOUT_KEY);

  return {
    phone_number,
    merchant_code: "MCH_LEGON_01",
    business_name: "Legon Canteen",
    payout_account: savedPayout ? (JSON.parse(savedPayout) as PayoutAccountModel) : null,
  };
}

// Payouts to the merchant's MoMo wallet are pretended to run every 3 hours,
// so taps paid within the last 3 hours count as "pending payout".
const PAYOUT_WINDOW_MS = 3 * 3_600_000;

function wait(ms = 500) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// SOFTPOS_01 is switched off and last checked in 3 hours ago, so taps after that only come from the pods.
const OFFLINE_SINCE = Date.now() - 3 * 3_600_000;
const allTerminals = ["POD_001", "POD_002", "SOFTPOS_01"];
const podsOnly = ["POD_001", "POD_002"];
const networks: MobileNetwork[] = ["MTN", "MTN", "Telecel", "AirtelTigo"];
const amounts = [450, 1200, 2500, 800, 1550, 300, 600, 950, 2000];

let tapCounter = 0;

function makeTap(createdAt: Date, settlement_state: TapModel["settlement_state"], terminalId?: string): TapModel {
  tapCounter += 1;
  const id = `tap_${createdAt.getTime()}_${tapCounter}`;
  const terminals = createdAt.getTime() < OFFLINE_SINCE ? allTerminals : podsOnly;

  return {
    id,
    reference: `mtap_${(createdAt.getTime() + tapCounter).toString(36).slice(-8)}`,
    terminal_id: terminalId ?? terminals[tapCounter % terminals.length],
    network: networks[tapCounter % networks.length],
    amount_pesewas: amounts[tapCounter % amounts.length],
    settlement_state,
    created_at: createdAt.toISOString(),
  };
}

// Today's taps so far, roughly one every 25 minutes since 07:00 (newest first).
function seedTodaysTaps(): TapModel[] {
  const now = new Date();
  const opening = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 7, 0, 0);
  const seeded: TapModel[] = [];

  for (let time = opening.getTime(), index = 0; time < now.getTime() - 60_000; time += 25 * 60_000, index++) {
    const state = index % 11 === 6 ? "DECLINED" : "SETTLED";
    seeded.unshift(makeTap(new Date(time), state));
  }

  return seeded;
}

let todaysTaps: TapModel[] = seedTodaysTaps();

// Payment history for the past 60 days, for Reports. Each day is built the same way every
// time (from the day's number, not Math.random), so totals don't change between visits.
const HISTORY_DAYS = 60;

function startOfToday(): Date {
  const now = new Date();

  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function buildPastDay(daysAgo: number): TapModel[] {
  const dayStart = new Date(startOfToday().getTime() - daysAgo * 86_400_000);
  // Busier on some days than others: between 14 and 31 taps, open 07:00 to 20:00.
  const tapCount = 14 + ((daysAgo * 7) % 18);
  const openMinutes = 13 * 60;
  const taps: TapModel[] = [];

  for (let index = 0; index < tapCount; index++) {
    const minute = 7 * 60 + Math.floor((index * openMinutes) / tapCount) + ((daysAgo + index) % 9);
    const createdAt = new Date(dayStart.getTime() + minute * 60_000);
    const state = (daysAgo + index) % 13 === 5 ? "DECLINED" : (daysAgo + index) % 41 === 9 ? "TIMEOUT" : "SETTLED";
    taps.unshift(makeTap(createdAt, state));
  }

  return taps;
}

const pastTaps: TapModel[] = Array.from({ length: HISTORY_DAYS }, (_, index) => buildPastDay(index + 1)).flat();

// Pods and SoftPOS phones. Online ones "send a heartbeat" whenever the list is fetched.
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

let terminalsList: TerminalModel[] = [
  { id: "trm_1", terminal_identifier: "POD_001", kind: "POD", status: "ACTIVE", hardware_mac: "24:6F:28:A1:3C:10", firmware_version: "1.4.2", last_heartbeat: "", paired_at: daysAgo(62) },
  { id: "trm_2", terminal_identifier: "POD_002", kind: "POD", status: "ACTIVE", hardware_mac: "24:6F:28:B7:52:E4", firmware_version: "1.4.2", last_heartbeat: "", paired_at: daysAgo(41) },
  { id: "trm_3", terminal_identifier: "SOFTPOS_01", kind: "SOFTPOS", status: "ACTIVE", hardware_mac: null, firmware_version: "2.1.0", last_heartbeat: "", paired_at: daysAgo(18) },
];

// Terminals that can take a payment right now: not paused, and not the switched-off SOFTPOS_01.
function terminalsTakingPayments(): string[] {
  return terminalsList
    .filter((terminal) => terminal.status === "ACTIVE" && terminal.terminal_identifier !== "SOFTPOS_01")
    .map((terminal) => terminal.terminal_identifier);
}

function updateTerminal(id: string, changes: Partial<TerminalModel>): TerminalModel {
  const terminal = terminalsList.find((item) => item.id === id);

  if (!terminal) {
    throw new Error("We couldn't find that terminal. It may already be unpaired.");
  }

  const updated = { ...terminal, ...changes };
  terminalsList = terminalsList.map((item) => (item.id === id ? updated : item));

  return updated;
}

// A valid demo pairing code shows on the pod's or phone's screen. Any 6 letters/numbers work,
// except this one, which pretends the code has expired.
export const EXPIRED_DEMO_PAIRING_CODE = "000000";

export const mockApi = {
  async requestLoginOtp(): Promise<void> {
    await wait();
  },

  async verifyLoginOtp(phone_number: string, otp: string): Promise<SessionModel> {
    await wait();

    if (otp !== DEMO_LOGIN_CODE) {
      throw new Error("That code is incorrect or has expired.");
    }

    // Every demo login belongs to the same sample merchant from the spec.
    localStorage.setItem(SESSION_KEY, JSON.stringify({ phone_number }));

    return withPayoutAccount(phone_number);
  },

  async getSession(): Promise<SessionModel | null> {
    const saved = localStorage.getItem(SESSION_KEY);
    if (!saved) return null;

    const { phone_number } = JSON.parse(saved) as { phone_number: string };

    return withPayoutAccount(phone_number);
  },

  // PLACEHOLDER for Paystack's "resolve account": returns the name on the account so the
  // merchant can confirm it. Numbers ending in seven zeros (e.g. 024 000 0000) pretend the account doesn't exist.
  async resolvePayoutAccount({ account_number }: ResolvePayoutPayload): Promise<ResolvedPayoutAccountModel> {
    await wait(900);

    if (/0{7}$/.test(account_number)) {
      throw new Error("We couldn't find an account with that number. Check it and try again.");
    }

    return { account_name: "LEGON CANTEEN ENTERPRISE" };
  },

  // PLACEHOLDER for Paystack's "create subaccount".
  async createSubaccount(payload: CreateSubaccountPayload): Promise<PayoutAccountModel> {
    await wait(1100);

    const { account_name } = await this.resolvePayoutAccount(payload);
    const account: PayoutAccountModel = {
      subaccount_code: `ACCT_${Math.random().toString(36).slice(2, 12)}`,
      method: payload.method,
      provider_code: payload.provider_code,
      provider_name: providerName(payload.method, payload.provider_code),
      account_number: payload.account_number,
      account_name,
      created_at: new Date().toISOString(),
    };
    localStorage.setItem(PAYOUT_KEY, JSON.stringify(account));

    return account;
  },

  async signOut(): Promise<void> {
    localStorage.removeItem(SESSION_KEY);
  },

  async getTodaysTaps(): Promise<TapModel[]> {
    await wait();

    return [...todaysTaps];
  },

  async getSummary(): Promise<MerchantSummaryModel> {
    await wait(400);

    const settled = todaysTaps.filter((tap) => tap.settlement_state === "SETTLED");
    const collected = settled.reduce((total, tap) => total + tap.amount_pesewas, 0);
    const pendingPayout = settled
      .filter((tap) => Date.now() - new Date(tap.created_at).getTime() < PAYOUT_WINDOW_MS)
      .reduce((total, tap) => total + tap.amount_pesewas, 0);

    return {
      collected_today_pesewas: collected,
      pending_payout_pesewas: pendingPayout,
      taps_today: settled.length,
      // Whole pesewas, as the backend would send them.
      average_ticket_pesewas: settled.length ? Math.round(collected / settled.length) : 0,
    };
  },

  // All taps between two calendar dates (inclusive), newest first. `from`/`to` are "YYYY-MM-DD".
  async getTransactions({ from, to }: DateRangeModel): Promise<TapModel[]> {
    await wait(600);

    const start = new Date(`${from}T00:00:00`).getTime();
    const end = new Date(`${to}T23:59:59.999`).getTime();

    return [...todaysTaps, ...pastTaps].filter((tap) => {
      const time = new Date(tap.created_at).getTime();

      return time >= start && time <= end;
    });
  },

  // The CSV the spec describes: Timestamp, Reference, Terminal, Network, Amount_GHS, Status.
  async exportTransactions(range: DateRangeModel): Promise<Blob> {
    const taps = await this.getTransactions(range);

    return new Blob([buildCsv(taps)], { type: "text/csv;charset=utf-8" });
  },

  async getTerminals(): Promise<TerminalModel[]> {
    await wait();

    const now = Date.now();
    terminalsList = terminalsList.map((terminal) => ({
      ...terminal,
      // Online devices checked in a few seconds ago; the offline one stays frozen in time.
      last_heartbeat: new Date(terminal.terminal_identifier === "SOFTPOS_01" ? OFFLINE_SINCE : now - 4000).toISOString(),
    }));

    return [...terminalsList];
  },

  async pairTerminal({ kind, pairing_code }: PairTerminalPayload): Promise<TerminalModel> {
    await wait(900);

    if (pairing_code === EXPIRED_DEMO_PAIRING_CODE) {
      throw new Error("That pairing code has expired. Restart pairing on the device to get a new one.");
    }

    const sameKind = terminalsList.filter((terminal) => terminal.kind === kind).length;
    const terminal: TerminalModel = {
      id: `trm_${Date.now()}`,
      terminal_identifier: kind === "POD" ? `POD_${String(sameKind + 1).padStart(3, "0")}` : `SOFTPOS_${String(sameKind + 1).padStart(2, "0")}`,
      kind,
      status: "ACTIVE",
      hardware_mac: kind === "POD" ? "24:6F:28:C9:0A:7D" : null,
      firmware_version: kind === "POD" ? "1.4.2" : "2.1.0",
      last_heartbeat: new Date().toISOString(),
      paired_at: new Date().toISOString(),
    };
    terminalsList = [...terminalsList, terminal];

    return terminal;
  },

  async setTerminalPaused({ id, paused }: SetTerminalPausedPayload): Promise<TerminalModel> {
    await wait();

    return updateTerminal(id, { status: paused ? "PAUSED" : "ACTIVE" });
  },

  async unpairTerminal({ id }: UnpairTerminalPayload): Promise<void> {
    await wait(700);

    if (!terminalsList.some((terminal) => terminal.id === id)) {
      throw new Error("We couldn't find that terminal. It may already be unpaired.");
    }
    terminalsList = terminalsList.filter((terminal) => terminal.id !== id);
  },

  // Pretends to be the SSE stream: a new tap arrives every 8–14 seconds as PENDING,
  // then 3 seconds later the MoMo charge settles (or about 1 in 7 is declined).
  subscribeToTaps(onEvent: (event: TapStreamEvent) => void): () => void {
    const timers: number[] = [];
    let stopped = false;

    const scheduleNextTap = () => {
      const delay = 8000 + Math.random() * 6000;

      timers.push(
        window.setTimeout(() => {
          if (stopped) return;

          // Only active, online terminals take payments; if none are (e.g. all paused), skip this one.
          const available = terminalsTakingPayments();
          if (available.length === 0) {
            scheduleNextTap();
            return;
          }

          const tap = makeTap(new Date(), "PENDING", available[tapCounter % available.length]);
          todaysTaps = [tap, ...todaysTaps];
          onEvent({ type: "tap.created", tap });

          timers.push(
            window.setTimeout(() => {
              if (stopped) return;

              const settled: TapModel = { ...tap, settlement_state: Math.random() < 0.14 ? "DECLINED" : "SETTLED" };
              todaysTaps = todaysTaps.map((item) => (item.id === tap.id ? settled : item));
              onEvent({ type: "tap.updated", tap: settled });
            }, 3000),
          );

          scheduleNextTap();
        }, delay),
      );
    };

    scheduleNextTap();

    return () => {
      stopped = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  },
};
