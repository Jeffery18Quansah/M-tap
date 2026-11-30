import type { TapStreamEvent } from "@/models/tap";

import { mockApi } from "@/lib/mock-api";

// Mock: spec lists GET /api/v1/merchant/summary, not deployed yet.
export const getSummaryService = () => mockApi.getSummary();

// Mock: there's no "today's taps" endpoint in the spec yet. The stream only sends new events,
// so the page needs this to show what already happened today (and to catch up after a reconnect).
export const getTodaysTapsService = () => mockApi.getTodaysTaps();

// Mock: spec lists GET /api/v1/merchant/stream (Server-Sent Events), not deployed yet.
// The real version will be roughly:
//   const source = new EventSource("/api/v1/merchant/stream", { withCredentials: true });
//   source.onmessage = (message) => onEvent(JSON.parse(message.data));
//   return () => source.close();
export const subscribeToTapStreamService = (onEvent: (event: TapStreamEvent) => void) =>
  mockApi.subscribeToTaps(onEvent);
