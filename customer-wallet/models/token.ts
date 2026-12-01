export type TokenType = "PHYSICAL_TAG" | "PVC_CARD" | "VIRTUAL_HCE";

export type TokenStatus = "PENDING_ACTIVATION" | "ACTIVE" | "FROZEN" | "REVOKED";

export interface TokenModel {
  tag_uid: string;
  token_type: TokenType;
  status: TokenStatus;
  activated_at: string;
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
