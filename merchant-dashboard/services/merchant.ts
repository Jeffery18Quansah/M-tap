import axios from "axios";

import type {
  MerchantTransactionPageApiModel,
  MerchantTransactionApiModel,
  MerchantTapEventApiModel,
  TapStreamEvent,
  MobileNetwork,
  TapModel,
} from "@/models/tap";
import type { MerchantSummaryApiModel, MerchantSummaryModel } from "@/models/merchant";
import type { DateRangeModel } from "@/models/report";

import { http, isUnauthorized, refreshSession } from "@/lib/http";
import { toDateKey } from "@/lib/date-range";

// The backend reports networks as MTN, TELECEL and AT.
function toNetwork(raw: string | undefined): MobileNetwork {
  switch ((raw ?? "").toUpperCase()) {
    case "MTN":
      return "MTN";
    case "TELECEL":
    case "VOD":
    case "VODAFONE":
      return "Telecel";
    case "AT":
    case "ATL":
    case "AIRTELTIGO":
      return "AirtelTigo";
    default:
      return "Unknown";
  }
}

function transactionToTap(row: MerchantTransactionApiModel): TapModel {
  return {
    id: row.id,
    reference: row.external_reference,
    terminal_id: row.terminal_identifier,
    network: toNetwork(row.network),
    amount_pesewas: row.amount_pesewas,
    settlement_state: row.settlement_state,
    created_at: row.created_at,
  };
}

function eventToTap(event: MerchantTapEventApiModel): TapModel {
  return {
    id: event.transaction_id,
    reference: event.external_reference,
    terminal_id: event.terminal_identifier ?? "",
    network: toNetwork(event.network),
    amount_pesewas: event.amount_pesewas,
    settlement_state: event.settlement_state,
    created_at: event.timestamp,
  };
}

const PAGE_SIZE = 200; // the backend's maximum
const MAX_PAGES = 50; // 10,000 taps; Reports limits ranges to keep well under this

// Every tap between two calendar dates (both included), newest first.
export async function getAllTransactions({ from, to }: DateRangeModel): Promise<TapModel[]> {
  const taps: TapModel[] = [];

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const { data } = await http.get<MerchantTransactionPageApiModel>("/merchant/transactions", {
      params: { from, to, page, limit: PAGE_SIZE },
    });
    taps.push(...data.items.map(transactionToTap));

    if (data.items.length < PAGE_SIZE || taps.length >= data.total_count) break;
  }

  return taps;
}

// The stream only sends new events, so the Live page loads what already happened today first
// (and again after a reconnect, to catch up).
export const getTodaysTapsService = () => {
  const today = toDateKey(new Date());
  return getAllTransactions({ from: today, to: today });
};

// Totals for every day from range.from to range.to. Cashiers can't read the summary (owners and
// managers only), so for them it's worked out from the taps, without the pending payout figure.
export const getSummaryService = async (range: DateRangeModel): Promise<MerchantSummaryModel> => {
  try {
    const { data } = await http.get<MerchantSummaryApiModel>("/merchant/summary", {
      params: { from: range.from, to: range.to },
    });

    return {
      collected_pesewas: data.todays_collections_pesewas,
      pending_payout_pesewas: data.pending_paystack_settlement_pesewas,
      paid_taps: data.completed_tap_count,
      declined_taps: data.declined_tap_count,
      average_ticket_pesewas: data.average_ticket_pesewas,
    };
  } catch (error) {
    if (!axios.isAxiosError(error) || error.response?.status !== 403) throw error;

    const taps = await getAllTransactions(range);
    const paid = taps.filter((tap) => tap.settlement_state === "SETTLED");
    const declined = taps.filter((tap) => tap.settlement_state === "DECLINED" || tap.settlement_state === "TIMEOUT");
    const collected = paid.reduce((total, tap) => total + tap.amount_pesewas, 0);

    return {
      collected_pesewas: collected,
      pending_payout_pesewas: null,
      paid_taps: paid.length,
      declined_taps: declined.length,
      average_ticket_pesewas: paid.length ? Math.round(collected / paid.length) : 0,
    };
  }
};

export interface TapStreamHandlers {
  onEvent: (event: TapStreamEvent) => void;
  // The stream is (re)connected. Events missed while it was down are replayed by the backend
  // where it still has them; callers should also re-fetch to be sure.
  onOpen: () => void;
  onDown: () => void;
  // The session can't be refreshed any more; the merchant has to sign in again.
  onSessionExpired: () => void;
}

const STREAM_URL = "/api/v1/merchant/stream";
const MAX_RETRY_MS = 30_000;

// GET /api/v1/merchant/stream (Server-Sent Events). The browser retries dropped connections itself
// and sends Last-Event-ID so the backend replays what was missed. A refused connection (e.g. the
// 15-minute access cookie expired) closes the stream instead, so then we refresh the session and
// reconnect with ?last_event_id, backing off up to 30 seconds.
export const subscribeToTapStreamService = (handlers: TapStreamHandlers): (() => void) => {
  let source: EventSource | null = null;
  let lastEventId: string | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let attempt = 0;
  let stopped = false;

  const handleTap = (message: MessageEvent<string>) => {
    if (message.lastEventId) lastEventId = message.lastEventId;

    try {
      const data = JSON.parse(message.data) as MerchantTapEventApiModel;
      const type = message.type === "tap.created" ? "tap.created" : "tap.updated";
      handlers.onEvent({ type, tap: eventToTap(data) });
    } catch {
      // Ignore a malformed event rather than dropping the whole stream.
    }
  };

  const scheduleReconnect = () => {
    if (stopped) return;

    const delay = Math.min(MAX_RETRY_MS, 1_000 * 2 ** attempt);
    attempt += 1;

    retryTimer = setTimeout(async () => {
      if (stopped) return;

      try {
        await refreshSession();
      } catch (error) {
        if (isUnauthorized(error)) {
          handlers.onSessionExpired();
          return;
        }
        // Offline or the backend is down: try again later.
        scheduleReconnect();
        return;
      }

      connect();
    }, delay);
  };

  const connect = () => {
    const url = lastEventId ? `${STREAM_URL}?last_event_id=${encodeURIComponent(lastEventId)}` : STREAM_URL;
    const current = new EventSource(url, { withCredentials: true });
    source = current;

    current.addEventListener("connected", () => {
      attempt = 0;
      handlers.onOpen();
    });
    current.addEventListener("tap.created", handleTap);
    current.addEventListener("tap.updated", handleTap);
    current.onerror = () => {
      handlers.onDown();

      // Still CONNECTING means the browser is retrying on its own.
      if (current.readyState !== EventSource.CLOSED) return;

      current.close();
      scheduleReconnect();
    };
  };

  connect();

  return () => {
    stopped = true;
    clearTimeout(retryTimer);
    source?.close();
  };
};
