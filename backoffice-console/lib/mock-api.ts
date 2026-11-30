/*
 * MOCK BACKEND — temporary.
 *
 * None of the /api/v1/admin/* endpoints in the spec are deployed yet (telemetry, merchants,
 * terminals, tokens/batch, audit-logs), and there is no staff login. This file stands in for
 * them so the console can be built and demoed. Field names follow the master spec where it
 * names them. Every staff action also writes an audit log entry, like the real append-only log.
 *
 * Replace each mock call in services/ with a real call once the endpoint exists, then delete this file.
 */

import type { TagLookupModel, TokenBatchModel, TokenBatchPayload, TokenBatchResultModel, TokenInventoryModel, TokenStatus } from "@/models/token";
import type { MerchantModel, RegisterMerchantPayload, SetMerchantStatusPayload } from "@/models/merchant";
import type { ProvisionTerminalPayload, RotateKeyPayload, TerminalModel, TerminalSecretModel } from "@/models/terminal";
import type { AuditLogModel, AuditPageModel, AuditQueryModel } from "@/models/audit";
import type { SessionModel, SignInPayload, VerifyMfaPayload } from "@/models/staff";
import type { UnfreezeTagPayload, VelocityAlertModel } from "@/models/risk";
import type { TelemetryModel } from "@/models/telemetry";

export const DEMO_MFA_CODE = "123456";

const SESSION_KEY = "mtap.backoffice.mock-session";
const AUDIT_PAGE_SIZE = 25;
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

function wait(ms = 450) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Small seeded random generator, so the sample data is the same on every visit.
function seededRandom(seed: number) {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const random = seededRandom(20261130);
const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)];
const hex = (length: number) => Array.from({ length }, () => Math.floor(random() * 16).toString(16)).join("").toUpperCase();
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

// A real secret for the demo: 32 random bytes from the browser's secure generator, as hex.
function newHmacSecret(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

// ---------------------------------------------------------------- merchants & terminals

const merchantSeeds: [string, string, MerchantModel["status"]][] = [
  ["MCH_LEGON_01", "Legon Canteen", "ACTIVE"],
  ["MCH_NIGHTMKT_01", "Night Market Kiosk", "ACTIVE"],
  ["MCH_SHUTTLE_01", "Campus Shuttle Co.", "ACTIVE"],
  ["MCH_UNITY_01", "Unity Hall Store", "ACTIVE"],
  ["MCH_BUSH_01", "Bush Canteen", "ACTIVE"],
  ["MCH_OSUJUICE_01", "Osu Fresh Juice", "ACTIVE"],
  ["MCH_KSIBOOKS_01", "Kumasi Book Hub", "SUSPENDED"],
  ["MCH_MADINA_01", "Madina Chop Bar", "ACTIVE"],
  ["MCH_TEMAFUEL_01", "Tema Fuel Mart", "ACTIVE"],
  ["MCH_ELBAKERY_01", "East Legon Bakery", "PENDING_KYC"],
  ["MCH_ACCMALL_03", "Accra Mall Kiosk 3", "ACTIVE"],
  ["MCH_CCPRINTS_01", "Cape Coast Prints", "PENDING_KYC"],
];

let merchants: MerchantModel[] = merchantSeeds.map(([merchant_code, business_name, status], index) => ({
  id: `mch_${index + 1}`,
  merchant_code,
  business_name,
  settlement_msisdn: `2332${pick(["4", "5", "0", "7"])}${String(1000000 + Math.floor(random() * 8999999))}`,
  status,
  terminal_count: 0,
  created_at: ago((120 - index * 9) * DAY),
}));

let terminals: TerminalModel[] = [];
let terminalNumber = 0;

merchants
  .filter((merchant) => merchant.status !== "PENDING_KYC")
  .forEach((merchant, merchantIndex) => {
    const count = 1 + (merchantIndex % 3);

    for (let index = 0; index < count; index++) {
      terminalNumber += 1;
      // A few pods have gone quiet so the fleet view has offline rows.
      const isOffline = terminalNumber % 7 === 3 || merchant.status === "SUSPENDED";
      const keyVersion = 1 + (terminalNumber % 3);

      terminals.push({
        id: `trm_${terminalNumber}`,
        terminal_identifier: `POD_${String(terminalNumber).padStart(3, "0")}`,
        hardware_mac: `24:6F:28:${hex(2)}:${hex(2)}:${hex(2)}`,
        merchant_code: merchant.merchant_code,
        business_name: merchant.business_name,
        last_heartbeat: isOffline ? ago((2 + terminalNumber) * HOUR) : "",
        key_version: keyVersion,
        key_rotated_at: ago((keyVersion === 1 ? 90 : 20 + terminalNumber) * DAY),
        created_at: ago((100 - terminalNumber) * DAY),
      });
    }

    merchant.terminal_count = count;
  });

// ---------------------------------------------------------------- risk alerts

let alerts: VelocityAlertModel[] = [
  { id: "alt_1", tag_uid: "04A38CF2196880", customer_msisdn: "233241234567", merchant_code: "MCH_NIGHTMKT_01", business_name: "Night Market Kiosk", rule: "3 unconfirmed PIN prompts in 10 minutes", failed_prompt_count: 3, triggered_at: ago(12 * 60_000) },
  { id: "alt_2", tag_uid: "04C1D2E3F4A5B7", customer_msisdn: "233205550192", merchant_code: "MCH_LEGON_01", business_name: "Legon Canteen", rule: "3 unconfirmed PIN prompts in 10 minutes", failed_prompt_count: 4, triggered_at: ago(48 * 60_000) },
  { id: "alt_3", tag_uid: "0471D3F8A23C15", customer_msisdn: "233548810034", merchant_code: "MCH_TEMAFUEL_01", business_name: "Tema Fuel Mart", rule: "3 unconfirmed PIN prompts in 10 minutes", failed_prompt_count: 3, triggered_at: ago(3 * HOUR) },
  { id: "alt_4", tag_uid: "08F4C2A17B3D52", customer_msisdn: "233277004561", merchant_code: "MCH_MADINA_01", business_name: "Madina Chop Bar", rule: "3 unconfirmed PIN prompts in 10 minutes", failed_prompt_count: 5, triggered_at: ago(7 * HOUR) },
];

// ---------------------------------------------------------------- token inventory

const inventoryCounts: Record<TokenStatus, number> = {
  UNCLAIMED: 6420,
  PENDING_ACTIVATION: 312,
  ACTIVE: 2875,
  FROZEN: 41,
  REVOKED: 96,
};

let batches: TokenBatchModel[] = [
  { id: "bat_6", batch_code: "BATCH-2026-11-A", uploaded_at: ago(4 * DAY), uploaded_by: "kofi.mensah@boronlabs.io", accepted: 2000, skipped: 0 },
  { id: "bat_5", batch_code: "BATCH-2026-10-B", uploaded_at: ago(26 * DAY), uploaded_by: "ama.boateng@boronlabs.io", accepted: 1500, skipped: 12 },
  { id: "bat_4", batch_code: "BATCH-2026-10-A", uploaded_at: ago(41 * DAY), uploaded_by: "kofi.mensah@boronlabs.io", accepted: 2500, skipped: 0 },
  { id: "bat_3", batch_code: "BATCH-2026-09-A", uploaded_at: ago(63 * DAY), uploaded_by: "esi.owusu@boronlabs.io", accepted: 1800, skipped: 4 },
  { id: "bat_2", batch_code: "BATCH-2026-08-A", uploaded_at: ago(95 * DAY), uploaded_by: "ama.boateng@boronlabs.io", accepted: 1000, skipped: 0 },
  { id: "bat_1", batch_code: "BATCH-2026-07-A", uploaded_at: ago(128 * DAY), uploaded_by: "esi.owusu@boronlabs.io", accepted: 944, skipped: 0 },
];

// UIDs the mock treats as "already registered", so uploads can show skipped duplicates.
const knownUids = new Set<string>([...alerts.map((alert) => alert.tag_uid), "04B91C2A5E6880", "04D9E8F7A6B5C4", "04E1F2A3B4C5D6"]);

// ---------------------------------------------------------------- audit log

const auditLog: AuditLogModel[] = [];
let auditCounter = 0;

function addAudit(entry: Omit<AuditLogModel, "id" | "created_at">, createdAt = new Date().toISOString()) {
  auditCounter += 1;
  auditLog.push({ id: `aud_${String(auditCounter).padStart(5, "0")}`, created_at: createdAt, ...entry });
  auditLog.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

const sampleStaff = ["ama.boateng@boronlabs.io", "kofi.mensah@boronlabs.io", "esi.owusu@boronlabs.io"];
const sampleTags = ["04A38CF2196880", "04C1D2E3F4A5B7", "0471D3F8A23C15", "08F4C2A17B3D52", "04B91C2A5E6880", "04D9E8F7A6B5C4"];

// About 400 entries over the last 14 days, mixing every actor and entity type.
for (let index = 0; index < 400; index++) {
  const createdAt = ago(Math.floor(random() * 14 * DAY));
  const merchant = pick(merchants);
  const tag = pick(sampleTags);
  const terminal = pick(terminals);
  const roll = random();

  if (roll < 0.34) {
    addAudit({ actor_type: "TERMINAL", actor_id: terminal.terminal_identifier, action: "TAP_RECEIVED", entity_type: "TRANSACTION", entity_id: `txn_${hex(8).toLowerCase()}`, metadata: { tag_uid: tag, amount_pesewas: pick([450, 1200, 2500, 800]), terminal_id: terminal.terminal_identifier, latency_ms: 40 + Math.floor(random() * 120) } }, createdAt);
  } else if (roll < 0.6) {
    addAudit({ actor_type: "SYSTEM", actor_id: "asynq:payments", action: "PAYMENT_SETTLED", entity_type: "TRANSACTION", entity_id: `txn_${hex(8).toLowerCase()}`, metadata: { paystack_reference: `mtap_${hex(8).toLowerCase()}`, event: "charge.success", amount_pesewas: pick([450, 1200, 2500, 800]) } }, createdAt);
  } else if (roll < 0.72) {
    addAudit({ actor_type: "CUSTOMER", actor_id: `2332${hex(4)}`, action: "TAG_ACTIVATED", entity_type: "TAG", entity_id: tag, metadata: { channel: pick(["QR", "NFC", "MANUAL"]), otp_attempts: 1 + Math.floor(random() * 2) } }, createdAt);
  } else if (roll < 0.8) {
    addAudit({ actor_type: "SYSTEM", actor_id: "redis:velocity", action: "TAG_FROZEN", entity_type: "TAG", entity_id: tag, metadata: { rule: "3 unconfirmed PIN prompts in 10 minutes", failed_prompt_count: 3 + Math.floor(random() * 3), window_seconds: 600 } }, createdAt);
  } else if (roll < 0.86) {
    addAudit({ actor_type: "STAFF", actor_id: pick(sampleStaff), action: "TAG_UNFROZEN", entity_type: "TAG", entity_id: tag, metadata: { reason: "Customer confirmed the prompts were theirs; network delay on MoMo side." } }, createdAt);
  } else if (roll < 0.9) {
    addAudit({ actor_type: "CUSTOMER", actor_id: `2332${hex(4)}`, action: "TAG_REVOKED", entity_type: "TAG", entity_id: tag, metadata: { reason: "Customer reported lost NFC sticker" } }, createdAt);
  } else if (roll < 0.94) {
    addAudit({ actor_type: "STAFF", actor_id: pick(sampleStaff), action: "TERMINAL_KEY_ROTATED", entity_type: "TERMINAL", entity_id: terminal.terminal_identifier, metadata: { merchant_code: terminal.merchant_code, key_version: terminal.key_version } }, createdAt);
  } else if (roll < 0.97) {
    addAudit({ actor_type: "MERCHANT", actor_id: merchant.merchant_code, action: "MERCHANT_LOGIN", entity_type: "MERCHANT", entity_id: merchant.merchant_code, metadata: { ip: `41.${Math.floor(random() * 255)}.${Math.floor(random() * 255)}.${Math.floor(random() * 255)}` } }, createdAt);
  } else {
    addAudit({ actor_type: "STAFF", actor_id: pick(sampleStaff), action: "MERCHANT_STATUS_CHANGED", entity_type: "MERCHANT", entity_id: merchant.merchant_code, metadata: { from: "PENDING_KYC", to: "ACTIVE", reason: "KYC documents verified" } }, createdAt);
  }
}

function currentStaffEmail(): string {
  const saved = localStorage.getItem(SESSION_KEY);

  return saved ? (JSON.parse(saved) as SessionModel).email : "unknown";
}

// ---------------------------------------------------------------- telemetry

// Taps per minute follow a gentle daily curve plus noise. Each minute is seeded by its own
// timestamp, so the chart doesn't jump around when the page refreshes.
function tapsForMinute(minute: number): number {
  const minuteRandom = seededRandom(minute);
  const hour = new Date(minute * 60_000).getHours();
  const busy = hour >= 11 && hour <= 14 ? 1.6 : hour >= 7 && hour <= 20 ? 1 : 0.25;

  return Math.round((18 + minuteRandom() * 14) * busy);
}

function jitter(value: number, spread: number) {
  return value + (Math.random() - 0.5) * spread;
}

// ---------------------------------------------------------------- the mock API

export const mockApi = {
  // Step 1 of sign-in: email + password. Any password of 8+ characters works in the demo.
  async signIn({ email, password }: SignInPayload): Promise<void> {
    await wait();

    if (password.length < 8 || !email.includes("@")) {
      throw new Error("That email and password don't match.");
    }
  },

  // Step 2: the 6-digit code from the staff member's authenticator app (mandatory MFA).
  async verifyMfa({ email, code }: VerifyMfaPayload): Promise<SessionModel> {
    await wait();

    if (code !== DEMO_MFA_CODE) {
      throw new Error("That code is incorrect. Codes change every 30 seconds, so use the newest one.");
    }

    // "ama.boateng@boronlabs.io" -> "Ama Boateng"
    const name = email
      .split("@")[0]
      .split(/[._-]/)
      .filter(Boolean)
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join(" ");
    const session: SessionModel = { email, name: name || email, role: "OPS_ADMIN" };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    addAudit({ actor_type: "STAFF", actor_id: email, action: "STAFF_LOGIN", entity_type: "STAFF", entity_id: email, metadata: { mfa: "totp" } });

    return session;
  },

  async getSession(): Promise<SessionModel | null> {
    const saved = localStorage.getItem(SESSION_KEY);

    return saved ? (JSON.parse(saved) as SessionModel) : null;
  },

  async signOut(): Promise<void> {
    localStorage.removeItem(SESSION_KEY);
  },

  async getTelemetry(): Promise<TelemetryModel> {
    await wait(350);

    const currentMinute = Math.floor(Date.now() / 60_000);

    return {
      generated_at: new Date().toISOString(),
      redis: {
        hit_rate_pct: Number(jitter(98.6, 0.8).toFixed(1)),
        avg_lookup_ms: Number(jitter(1.4, 0.5).toFixed(2)),
        keys: 3192 + Math.floor(Math.random() * 20),
        memory_used_mb: Math.round(jitter(212, 6)),
        memory_max_mb: 512,
      },
      postgres: {
        pool_active: Math.max(1, Math.round(jitter(9, 4))),
        pool_idle: Math.max(0, Math.round(jitter(11, 4))),
        pool_max: 25,
        avg_query_ms: Number(jitter(6.2, 2).toFixed(1)),
      },
      queues: [
        { name: "payments", active: Math.round(jitter(6, 4)), pending: Math.round(jitter(14, 8)), retry: 2, dead: 0 },
        { name: "sms", active: Math.round(jitter(2, 2)), pending: Math.round(jitter(4, 4)), retry: 1, dead: 3 },
        { name: "webhooks", active: Math.round(jitter(3, 2)), pending: Math.round(jitter(5, 4)), retry: 0, dead: 0 },
      ].map((queue) => ({ ...queue, active: Math.max(0, queue.active), pending: Math.max(0, queue.pending) })),
      taps_per_minute: Array.from({ length: 30 }, (_, index) => {
        const minute = currentMinute - 29 + index;

        return { minute: new Date(minute * 60_000).toISOString(), count: tapsForMinute(minute) };
      }),
    };
  },

  async getAlerts(): Promise<VelocityAlertModel[]> {
    await wait();

    return [...alerts];
  },

  async unfreezeTag({ alert_id, tag_uid, reason }: UnfreezeTagPayload): Promise<void> {
    await wait(700);

    alerts = alerts.filter((alert) => alert.id !== alert_id);
    inventoryCounts.FROZEN = Math.max(0, inventoryCounts.FROZEN - 1);
    inventoryCounts.ACTIVE += 1;
    addAudit({ actor_type: "STAFF", actor_id: currentStaffEmail(), action: "TAG_UNFROZEN", entity_type: "TAG", entity_id: tag_uid, metadata: { reason, alert_id } });
  },

  async getMerchants(): Promise<MerchantModel[]> {
    await wait();

    return [...merchants];
  },

  async registerMerchant(payload: RegisterMerchantPayload): Promise<MerchantModel> {
    await wait(700);

    if (merchants.some((merchant) => merchant.merchant_code === payload.merchant_code)) {
      throw new Error(`${payload.merchant_code} is already taken. Choose another merchant code.`);
    }

    const merchant: MerchantModel = { id: `mch_${Date.now()}`, ...payload, status: "PENDING_KYC", terminal_count: 0, created_at: new Date().toISOString() };
    merchants = [merchant, ...merchants];
    addAudit({ actor_type: "STAFF", actor_id: currentStaffEmail(), action: "MERCHANT_REGISTERED", entity_type: "MERCHANT", entity_id: merchant.merchant_code, metadata: { business_name: merchant.business_name, settlement_msisdn: merchant.settlement_msisdn } });

    return merchant;
  },

  async setMerchantStatus({ id, status, reason }: SetMerchantStatusPayload): Promise<MerchantModel> {
    await wait(600);

    const merchant = merchants.find((item) => item.id === id);
    if (!merchant) throw new Error("We couldn't find that merchant.");

    const updated = { ...merchant, status };
    merchants = merchants.map((item) => (item.id === id ? updated : item));
    addAudit({ actor_type: "STAFF", actor_id: currentStaffEmail(), action: "MERCHANT_STATUS_CHANGED", entity_type: "MERCHANT", entity_id: merchant.merchant_code, metadata: { from: merchant.status, to: status, reason } });

    return updated;
  },

  async getTerminals(): Promise<TerminalModel[]> {
    await wait();

    // Online pods "check in" whenever the list is fetched; offline ones keep their old heartbeat.
    terminals = terminals.map((terminal) =>
      terminal.last_heartbeat && Date.now() - new Date(terminal.last_heartbeat).getTime() > HOUR
        ? terminal
        : { ...terminal, last_heartbeat: ago(2000 + Math.floor(Math.random() * 20_000)) },
    );

    return [...terminals];
  },

  async provisionTerminal(payload: ProvisionTerminalPayload): Promise<TerminalSecretModel> {
    await wait(900);

    if (terminals.some((terminal) => terminal.terminal_identifier === payload.terminal_identifier)) {
      throw new Error(`${payload.terminal_identifier} already exists. Use the next free identifier.`);
    }
    if (terminals.some((terminal) => terminal.hardware_mac === payload.hardware_mac)) {
      throw new Error("A terminal with that hardware MAC is already provisioned.");
    }

    const merchant = merchants.find((item) => item.merchant_code === payload.merchant_code);
    if (!merchant) throw new Error("We couldn't find that merchant.");

    const now = new Date().toISOString();
    const terminal: TerminalModel = {
      id: `trm_${Date.now()}`,
      ...payload,
      business_name: merchant.business_name,
      last_heartbeat: now,
      key_version: 1,
      key_rotated_at: now,
      created_at: now,
    };
    terminals = [terminal, ...terminals];
    merchants = merchants.map((item) => (item.id === merchant.id ? { ...item, terminal_count: item.terminal_count + 1 } : item));
    // The secret itself is never written to the audit log.
    addAudit({ actor_type: "STAFF", actor_id: currentStaffEmail(), action: "TERMINAL_PROVISIONED", entity_type: "TERMINAL", entity_id: terminal.terminal_identifier, metadata: { merchant_code: terminal.merchant_code, hardware_mac: terminal.hardware_mac, key_version: 1 } });

    return { terminal, hmac_secret: newHmacSecret() };
  },

  async rotateTerminalKey({ id }: RotateKeyPayload): Promise<TerminalSecretModel> {
    await wait(800);

    const terminal = terminals.find((item) => item.id === id);
    if (!terminal) throw new Error("We couldn't find that terminal.");

    const updated = { ...terminal, key_version: terminal.key_version + 1, key_rotated_at: new Date().toISOString() };
    terminals = terminals.map((item) => (item.id === id ? updated : item));
    addAudit({ actor_type: "STAFF", actor_id: currentStaffEmail(), action: "TERMINAL_KEY_ROTATED", entity_type: "TERMINAL", entity_id: terminal.terminal_identifier, metadata: { merchant_code: terminal.merchant_code, key_version: updated.key_version } });

    return { terminal: updated, hmac_secret: newHmacSecret() };
  },

  async getTokenInventory(): Promise<TokenInventoryModel> {
    await wait();

    const total = Object.values(inventoryCounts).reduce((sum, count) => sum + count, 0);

    return { counts: { ...inventoryCounts }, total };
  },

  async getTokenBatches(): Promise<TokenBatchModel[]> {
    await wait();

    return [...batches];
  },

  async uploadTokenBatch({ uids, file_name }: TokenBatchPayload): Promise<TokenBatchResultModel> {
    await wait(1200);

    const fresh = uids.filter((uid) => !knownUids.has(uid));
    fresh.forEach((uid) => knownUids.add(uid));
    inventoryCounts.UNCLAIMED += fresh.length;

    const date = new Date();
    const sameMonth = batches.filter((batch) => batch.batch_code.startsWith(`BATCH-${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`)).length;
    const batch: TokenBatchModel = {
      id: `bat_${Date.now()}`,
      batch_code: `BATCH-${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String.fromCharCode(65 + sameMonth)}`,
      uploaded_at: date.toISOString(),
      uploaded_by: currentStaffEmail(),
      accepted: fresh.length,
      skipped: uids.length - fresh.length,
    };
    batches = [batch, ...batches];
    addAudit({ actor_type: "STAFF", actor_id: currentStaffEmail(), action: "TOKEN_BATCH_UPLOADED", entity_type: "TOKEN_BATCH", entity_id: batch.batch_code, metadata: { file_name, accepted: batch.accepted, skipped: batch.skipped } });

    return { batch, already_registered: batch.skipped };
  },

  async lookupTag(tag_uid: string): Promise<TagLookupModel | null> {
    await wait(500);

    const alert = alerts.find((item) => item.tag_uid === tag_uid);
    if (alert) {
      return { tag_uid, status: "FROZEN", batch_code: "BATCH-2026-09-A", customer_msisdn: alert.customer_msisdn, activated_at: ago(30 * DAY), failed_prompt_count: alert.failed_prompt_count };
    }

    // Anything else gets a stable made-up record from its own characters; some UIDs "don't exist".
    const code = [...tag_uid].reduce((sum, char) => sum + char.charCodeAt(0), 0);
    if (code % 6 === 0 && !knownUids.has(tag_uid)) return null;

    const statuses: TokenStatus[] = ["ACTIVE", "ACTIVE", "ACTIVE", "UNCLAIMED", "PENDING_ACTIVATION", "REVOKED"];
    const status = statuses[code % statuses.length];
    const claimed = status !== "UNCLAIMED";

    return {
      tag_uid,
      status,
      batch_code: pick(batches).batch_code,
      customer_msisdn: claimed ? `2332${String(40000000 + (code * 7919) % 9999999).padStart(8, "0")}` : null,
      activated_at: status === "ACTIVE" || status === "REVOKED" ? ago((code % 60) * DAY) : null,
      failed_prompt_count: 0,
    };
  },

  async getAuditLogs(query: AuditQueryModel, cursor: string | null): Promise<AuditPageModel> {
    await wait(400);

    const search = query.entity_id?.trim().toLowerCase();
    const from = query.from ? new Date(`${query.from}T00:00:00`).getTime() : null;
    const to = query.to ? new Date(`${query.to}T23:59:59.999`).getTime() : null;

    const matches = auditLog.filter((entry) => {
      const time = new Date(entry.created_at).getTime();

      return (
        (!query.entity_type || entry.entity_type === query.entity_type) &&
        (!query.action || entry.action === query.action) &&
        (!query.actor_type || entry.actor_type === query.actor_type) &&
        (!search || entry.entity_id.toLowerCase().includes(search) || entry.actor_id.toLowerCase().includes(search)) &&
        (from === null || time >= from) &&
        (to === null || time <= to)
      );
    });

    const start = cursor ? Number(cursor) : 0;
    const end = start + AUDIT_PAGE_SIZE;

    return { items: matches.slice(start, end), next_cursor: end < matches.length ? String(end) : null };
  },
};
