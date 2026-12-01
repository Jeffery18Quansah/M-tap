import type { StartLinkingPayload, SubmitLinkingCodePayload } from "@/models/linking";

import { mockApi } from "@/lib/mock-api";

// Mock: linking with the GH₵ 1.00 Paystack check isn't on the backend yet.
// Replace each with an http call (lib/http.ts) when the endpoints ship.

export const startLinkingService = (payload: StartLinkingPayload) => mockApi.startLinking(payload);

export const submitLinkingCodeService = (payload: SubmitLinkingCodePayload) => mockApi.submitLinkingCode(payload);

export const getLinkingStatusService = (reference: string) => mockApi.getLinkingStatus(reference);
