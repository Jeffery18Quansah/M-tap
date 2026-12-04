export type TokenType = "PHYSICAL_TAG" | "PVC_CARD" | "VIRTUAL_HCE";

export type TokenStatus = "PENDING_ACTIVATION" | "ACTIVE" | "FROZEN" | "REVOKED";

export interface TokenModel {
  tag_uid: string;
  token_type: TokenType;
  status: TokenStatus;
  // Null until the tag finishes linking.
  activated_at: string | null;
}

// POST /api/v1/tags/freeze (sent as action FREEZE / UNFREEZE).
export interface FreezeTokenPayload {
  tag_uid: string;
  frozen: boolean;
}

// POST /api/v1/tags/revoke (signed-in owner only).
export interface RevokeTokenPayload {
  tag_uid: string;
  reason?: string;
}
