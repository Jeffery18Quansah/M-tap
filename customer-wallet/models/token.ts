export type TokenType = "PHYSICAL_TAG" | "PVC_CARD" | "VIRTUAL_HCE";

export type TokenStatus = "PENDING_ACTIVATION" | "ACTIVE" | "FROZEN" | "REVOKED";

export interface TokenModel {
  tag_uid: string;
  token_type: TokenType;
  status: TokenStatus;
  activated_at: string;
}

// POST /api/v1/tags/initiate-pairing (live): sends an SMS code to the phone.
export interface InitiatePairingPayload {
  tag_uid: string;
  phone_number: string;
}

// POST /api/v1/tags/verify-otp (live): activates the tag when the code matches.
export interface VerifyPairingPayload {
  tag_uid: string;
  otp: string;
}

// The API docs don't describe this response body yet, so both fields are optional.
export interface VerifyPairingResponseModel {
  tag_uid?: string;
  activated_at?: string;
}

// Freeze endpoint is not deployed yet (mock).
export interface FreezeTokenPayload {
  tag_uid: string;
  frozen: boolean;
}

// Matches the live POST /api/v1/tags/revoke contract.
export interface RevokeTokenPayload {
  tag_uid: string;
  reason?: string;
}
