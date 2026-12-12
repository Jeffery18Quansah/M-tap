import type { ProvisionTerminalPayload, RotateKeyPayload, TerminalModel, TerminalSecretModel } from "@/models/terminal";
import type { MerchantModel, MerchantPageApiModel, RegisterMerchantPayload, SetMerchantStatusPayload } from "@/models/merchant";
import type { AuditLogModel, AuditPageModel, AuditQueryModel } from "@/models/audit";
import type { TelemetryApiModel, TelemetryModel } from "@/models/telemetry";
import type { UnfreezeTagPayload, VelocityAlertModel } from "@/models/risk";
import type {
  TagLookupModel,
  TokenBatchApiModel,
  TokenBatchModel,
  TokenBatchPayload,
  TokenBatchResultModel,
  TokenInventoryModel,
  TokenListModel,
  TokenListQueryModel,
  TokenRowApiModel,
  TokenStatus,
} from "@/models/token";
import type { OverviewModel } from "@/models/overview";
import type { NotificationFeedModel } from "@/models/notification";

import { http, isNotFound } from "@/lib/http";

const MB = 1024 * 1024;

// ---------------------------------------------------------------- overview

// Money, customers, merchants, pods and taps over the last `days` days.
export const getOverviewService = async (days: number): Promise<OverviewModel> => {
  const { data } = await http.get<OverviewModel>("/admin/overview", { params: { days } });
  return { ...data, daily: data.daily ?? [], top_merchants: data.top_merchants ?? [] };
};

// ---------------------------------------------------------------- notifications

export const getNotificationsService = async (): Promise<NotificationFeedModel> => {
  const { data } = await http.get<NotificationFeedModel>("/admin/notifications");
  return { items: data.items ?? [], unread_count: data.unread_count };
};

export const markNotificationsReadService = async () => {
  await http.post("/admin/notifications/read");
};

// ---------------------------------------------------------------- system & risk

export interface TelemetryWithAlerts {
  telemetry: TelemetryModel;
  alerts: VelocityAlertModel[];
}

// One call feeds the Overview and the Risk page: the backend sends frozen tags with the telemetry.
export const getTelemetryService = async (): Promise<TelemetryWithAlerts> => {
  const { data } = await http.get<TelemetryApiModel>("/admin/telemetry");
  const { redis, postgres_pool: pool } = data;
  const lookups = redis.keyspace_hits + redis.keyspace_misses;

  return {
    telemetry: {
      generated_at: data.timestamp,
      redis: {
        connected: redis.connected,
        hit_rate_pct: lookups > 0 ? redis.hit_rate_bps / 100 : null,
        ping_ms: redis.ping_latency_us / 1000,
        keys: redis.keys,
        memory_used_mb: Math.round((redis.used_memory_bytes / MB) * 10) / 10,
        memory_max_mb: redis.max_memory_bytes > 0 ? Math.round(redis.max_memory_bytes / MB) : null,
      },
      postgres: {
        pool_active: pool.acquired_conns,
        pool_idle: pool.idle_conns,
        pool_max: pool.max_conns,
        avg_acquire_ms: pool.acquire_count > 0 ? Math.round((pool.acquire_duration_ms / pool.acquire_count) * 100) / 100 : 0,
      },
      queues: data.queues.map((queue) => ({
        name: queue.queue,
        active: queue.active,
        pending: queue.pending,
        retry: queue.retry,
        dead: queue.dead_letter,
      })),
      taps_per_minute: data.taps_per_minute ?? [],
    },
    alerts: data.velocity_alerts.map((alert) => ({
      tag_uid: alert.tag_uid,
      token_type: alert.token_type,
      customer_msisdn: alert.customer_phone ?? null,
      failed_prompt_count: alert.failed_prompt_count,
      frozen_at: alert.updated_at,
    })),
  };
};

export const unfreezeTagService = async ({ tag_uid, reason }: UnfreezeTagPayload) => {
  await http.post(`/admin/tokens/${encodeURIComponent(tag_uid)}/unfreeze`, { reason });
};

// The card can't be linked or pay again (until restored). Works for cards in stock and linked cards.
export const revokeTagService = async ({ tag_uid, reason }: UnfreezeTagPayload) => {
  await http.post(`/admin/tokens/${encodeURIComponent(tag_uid)}/revoke`, { reason });
};

// Undoes a revoke made by mistake: a card with an owner comes back frozen, one without goes back to stock.
export const restoreTagService = async ({ tag_uid, reason }: UnfreezeTagPayload) => {
  await http.post(`/admin/tokens/${encodeURIComponent(tag_uid)}/restore`, { reason });
};

// ---------------------------------------------------------------- merchants

// The full Ghana Card number, for checking a business owner's identity. The backend records who
// asked and why in the audit log.
export const revealGhanaCardService = async ({ merchant_id, reason }: { merchant_id: string; reason: string }) => {
  const { data } = await http.post<{ ghana_card_number: string }>(
    `/admin/merchants/${encodeURIComponent(merchant_id)}/ghana-card/reveal`,
    { reason },
  );
  return data.ghana_card_number;
};

const MERCHANT_PAGE_SIZE = 200;
// The page filters and searches in the browser, so it loads every merchant (up to 2,000).
const MAX_MERCHANT_PAGES = 10;

type MerchantApiItem = MerchantPageApiModel["items"][number];

const toMerchant = (merchant: MerchantApiItem & { terminal_count?: number }): MerchantModel => ({
  ...merchant,
  resolved_account_name: merchant.resolved_account_name ?? null,
  kyc_rejection_reason: merchant.kyc_rejection_reason ?? null,
  terminal_count: merchant.terminal_count ?? 0,
  business_category: merchant.business_category ?? null,
  ghana_card_number: merchant.ghana_card_number ?? null,
  tin_number: merchant.tin_number ?? null,
  owner_name: merchant.owner_name ?? null,
});

export const getMerchantsService = async (): Promise<MerchantModel[]> => {
  const merchants: MerchantModel[] = [];

  for (let page = 1; page <= MAX_MERCHANT_PAGES; page++) {
    const { data } = await http.get<MerchantPageApiModel>("/admin/merchants", {
      params: { page, limit: MERCHANT_PAGE_SIZE },
    });
    merchants.push(...data.items.map(toMerchant));
    if (merchants.length >= data.total_count || data.items.length < MERCHANT_PAGE_SIZE) break;
  }

  return merchants;
};

export const registerMerchantService = async (payload: RegisterMerchantPayload): Promise<MerchantModel> => {
  const { data } = await http.post<{ merchant: MerchantApiItem }>("/admin/merchants", {
    ...payload,
    settlement_type: "MOMO",
    settlement_account_number: payload.settlement_msisdn,
    operator_phone: payload.settlement_msisdn,
  });

  return toMerchant(data.merchant);
};

// Approving or rejecting KYC goes through the review endpoint; suspending and reactivating is a status change.
export const setMerchantStatusService = async ({ merchant, status, reason }: SetMerchantStatusPayload): Promise<MerchantModel> => {
  const isKycReview = merchant.status === "PENDING_KYC" || merchant.status === "KYC_REJECTED";

  const { data } = isKycReview
    ? await http.post<MerchantApiItem>(`/admin/merchants/${merchant.id}/kyc-review`, {
        decision: status === "ACTIVE" ? "APPROVE" : "REJECT",
        reason,
      })
    : await http.patch<MerchantApiItem>(`/admin/merchants/${merchant.id}`, { status, reason });

  return toMerchant({ ...data, terminal_count: merchant.terminal_count });
};

// ---------------------------------------------------------------- terminals

type TerminalApiItem = Omit<TerminalModel, "label" | "hardware_mac" | "last_heartbeat" | "key_version" | "key_rotated_at"> & {
  label?: string;
  hardware_mac?: string;
  last_heartbeat?: string;
  key_version?: number;
  key_rotated_at?: string;
};

const toTerminal = (terminal: TerminalApiItem): TerminalModel => ({
  ...terminal,
  label: terminal.label ?? null,
  hardware_mac: terminal.hardware_mac ?? null,
  last_heartbeat: terminal.last_heartbeat ?? null,
  key_version: terminal.key_version ?? 1,
  key_rotated_at: terminal.key_rotated_at ?? null,
});

const toSecret = (data: { terminal: TerminalApiItem; hmac_secret: string }): TerminalSecretModel => ({
  terminal: toTerminal(data.terminal),
  hmac_secret: data.hmac_secret,
});

export const getTerminalsService = async (): Promise<TerminalModel[]> => {
  const { data } = await http.get<{ terminals: TerminalApiItem[] }>("/admin/terminals");
  return data.terminals.map(toTerminal);
};

export const provisionTerminalService = async (payload: ProvisionTerminalPayload): Promise<TerminalSecretModel> => {
  const { data } = await http.post<{ terminal: TerminalApiItem; hmac_secret: string }>("/admin/terminals", {
    ...payload,
    terminal_type: "ESP32_POD",
  });
  return toSecret(data);
};

export const rotateTerminalKeyService = async ({ id }: RotateKeyPayload): Promise<TerminalSecretModel> => {
  const { data } = await http.post<{ terminal: TerminalApiItem; hmac_secret: string }>(`/admin/terminals/${id}/rotate-key`);
  return toSecret(data);
};

// ---------------------------------------------------------------- tokens

const toBatch = (batch: TokenBatchApiModel): TokenBatchModel => ({
  id: batch.id,
  file_name: batch.filename,
  uploaded_at: batch.created_at,
  uploaded_by: batch.uploaded_by,
  accepted: batch.inserted_count,
  skipped: batch.duplicate_count,
});

const tokenStatuses: TokenStatus[] = ["UNCLAIMED", "PENDING_ACTIVATION", "ACTIVE", "FROZEN", "REVOKED"];

// The counts and the recent batches come back together; limit=1 skips the token list we don't show.
export const getTokenInventoryService = async (): Promise<TokenInventoryModel> => {
  const { data } = await http.get<{ status_breakdown: Record<string, number>; recent_batches: TokenBatchApiModel[] }>(
    "/admin/tokens/inventory",
    { params: { limit: 1 } },
  );
  const counts = Object.fromEntries(tokenStatuses.map((status) => [status, data.status_breakdown[status] ?? 0])) as Record<
    TokenStatus,
    number
  >;

  return {
    counts,
    total: Object.values(data.status_breakdown).reduce((sum, count) => sum + count, 0),
    batches: data.recent_batches.map(toBatch),
  };
};

export const TOKEN_PAGE_SIZE = 25;

// Every card and sticker, newest first, filtered by status and searched by card ID or phone.
export const getTokenListService = async ({ status, q, page }: TokenListQueryModel): Promise<TokenListModel> => {
  const { data } = await http.get<{ tokens: TokenRowApiModel[] | null; total_count: number }>("/admin/tokens/inventory", {
    params: { status: status || undefined, q: q.trim() || undefined, page, limit: TOKEN_PAGE_SIZE },
  });

  return {
    tokens: (data.tokens ?? []).map((token) => ({
      tag_uid: token.tag_uid,
      status: token.status,
      token_type: token.token_type,
      customer_msisdn: token.customer_phone ?? null,
      batch_file_name: token.batch_name ?? null,
      activated_at: token.activated_at ?? null,
      updated_at: token.updated_at,
    })),
    total: data.total_count,
    page,
    page_count: Math.max(1, Math.ceil(data.total_count / TOKEN_PAGE_SIZE)),
  };
};

// Sends only the UIDs that passed the browser check, as a fresh CSV with the chosen token type on every row.
export const uploadTokenBatchService = async ({
  uids,
  file_name,
  token_type,
}: TokenBatchPayload): Promise<TokenBatchResultModel> => {
  const rows = ["tag_uid,token_type", ...uids.map((uid) => `${uid},${token_type}`)];
  const form = new FormData();
  form.append("file", new Blob([rows.join("\n") + "\n"], { type: "text/csv" }), file_name);

  const { data } = await http.post<{ batch: TokenBatchApiModel }>("/admin/tokens/batch", form);
  return { batch: toBatch(data.batch) };
};

// null when the UID isn't in the inventory.
export const lookupTagService = async (tagUid: string): Promise<TagLookupModel | null> => {
  try {
    const { data } = await http.get<{
      tag_uid: string;
      status: TokenStatus;
      token_type: string;
      batch_filename?: string;
      customer_phone?: string;
      activated_at?: string;
      failed_prompt_count: number;
    }>(`/admin/tokens/${encodeURIComponent(tagUid)}`);

    return {
      tag_uid: data.tag_uid,
      status: data.status,
      token_type: data.token_type,
      batch_file_name: data.batch_filename ?? null,
      customer_msisdn: data.customer_phone ?? null,
      activated_at: data.activated_at ?? null,
      failed_prompt_count: data.failed_prompt_count,
    };
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
};

// ---------------------------------------------------------------- audit

export const AUDIT_PAGE_SIZE = 25;

export const getAuditLogsService = async (query: AuditQueryModel, page: number): Promise<AuditPageModel> => {
  const { data } = await http.get<{
    items: (Omit<AuditLogModel, "actor_id" | "actor_label" | "metadata"> & {
      actor_id?: string;
      actor_label?: string;
      metadata: Record<string, unknown> | null;
    })[];
    total_count: number;
  }>("/admin/audit-logs", { params: { ...query, page, limit: AUDIT_PAGE_SIZE } });

  return {
    items: data.items.map((entry) => ({
      ...entry,
      actor_id: entry.actor_id ?? null,
      actor_label: entry.actor_label ?? null,
      metadata: entry.metadata ?? {},
    })),
    next_page: page * AUDIT_PAGE_SIZE < data.total_count ? page + 1 : null,
  };
};
