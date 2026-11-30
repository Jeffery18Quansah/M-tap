import type { PairTerminalPayload, SetTerminalPausedPayload, UnpairTerminalPayload } from "@/models/terminal";

import { mockApi } from "@/lib/mock-api";

// Mock: spec lists GET /api/v1/merchant/terminals, not deployed yet.
export const getTerminalsService = () => mockApi.getTerminals();

// Mock: the spec mentions a "+ Pair Terminal" modal but no endpoint for it.
export const pairTerminalService = (payload: PairTerminalPayload) => mockApi.pairTerminal(payload);

// Mock: the spec doesn't list merchant terminal actions yet.
export const setTerminalPausedService = (payload: SetTerminalPausedPayload) => mockApi.setTerminalPaused(payload);

export const unpairTerminalService = (payload: UnpairTerminalPayload) => mockApi.unpairTerminal(payload);
