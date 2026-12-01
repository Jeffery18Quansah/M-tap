import type { FreezeTokenPayload, RevokeTokenPayload } from "@/models/token";

import { mockApi } from "@/lib/mock-api";

// Linking a tag now uses the GH₵ 1.00 Paystack check: see services/linking.ts.

// Mock: no "list my tokens" endpoint yet.
export const getTokensService = () => mockApi.getTokens();

// Mock: no freeze endpoint yet.
export const setTokenFrozenService = (payload: FreezeTokenPayload) => mockApi.setTokenFrozen(payload);

// Mock for now. POST /api/v1/tags/revoke exists, but it is permanent and the card list is
// still mock data. When the list is live, switch to: http.post("/tags/revoke", payload)
export const revokeTokenService = (payload: RevokeTokenPayload) => mockApi.revokeToken(payload);
