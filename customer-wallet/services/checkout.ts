import type { ReverseTapPayload } from "@/models/checkout";

import { mockApi } from "@/lib/mock-api";

// Mock: the spec lists POST /api/v1/checkout/reverse-tap, but it isn't deployed yet,
// and there's no endpoint yet for reading a payment's details or status.

export const getCheckoutIntentService = (txId: string) => mockApi.getCheckoutIntent(txId);

export const payReverseTapService = (payload: ReverseTapPayload) => mockApi.payReverseTap(payload);

export const getCheckoutStatusService = (txId: string) => mockApi.getCheckoutStatus(txId);
