import type {
  VerifyPairingResponseModel,
  InitiatePairingPayload,
  VerifyPairingPayload,
  FreezeTokenPayload,
  RevokeTokenPayload,
} from "@/models/token";

import { mockApi } from "@/lib/mock-api";
import { http } from "@/lib/http";

// Live: sends a real SMS code to the phone number.
export const initiatePairingService = (payload: InitiatePairingPayload) =>
  http.post("/tags/initiate-pairing", payload).then(() => undefined);

// Live: activates the tag on the backend when the code matches.
export const verifyPairingService = (payload: VerifyPairingPayload) =>
  http.post<VerifyPairingResponseModel>("/tags/verify-otp", payload).then((res) => {
    // Until a "list my tokens" endpoint exists, add the new token to the mock card list.
    mockApi.recordActivatedToken(
      res.data?.tag_uid ?? payload.tag_uid,
      res.data?.activated_at ?? new Date().toISOString(),
    );

    return res.data;
  });

// Mock: no "list my tokens" endpoint yet.
export const getTokensService = () => mockApi.getTokens();

// Mock: no freeze endpoint yet.
export const setTokenFrozenService = (payload: FreezeTokenPayload) => mockApi.setTokenFrozen(payload);

// Mock for now. POST /api/v1/tags/revoke exists, but it is permanent and the card list is
// still mock data. When the list is live, switch to: http.post("/tags/revoke", payload)
export const revokeTokenService = (payload: RevokeTokenPayload) => mockApi.revokeToken(payload);
