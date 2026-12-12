import type { FreezeTokenPayload, RevokeTokenPayload, TokenModel } from "@/models/token";

import { http } from "@/lib/http";

interface ApiToken {
  tag_uid: string;
  token_type: TokenModel["token_type"];
  status: TokenModel["status"];
  activated_at: string | null;
}

const toToken = (token: ApiToken): TokenModel => ({
  tag_uid: token.tag_uid,
  token_type: token.token_type,
  status: token.status,
  activated_at: token.activated_at,
});

export const getTokensService = async (): Promise<TokenModel[]> => {
  const { data } = await http.get<{ tokens: ApiToken[] }>("/customer/tags");
  return data.tokens.map(toToken);
};

export const setTokenFrozenService = async ({ tag_uid, frozen }: FreezeTokenPayload): Promise<TokenModel> => {
  const { data } = await http.post<{ token: ApiToken }>("/tags/freeze", {
    tag_uid,
    action: frozen ? "FREEZE" : "UNFREEZE",
  });
  return toToken(data.token);
};

// Permanent: the tag can never be linked again.
export const revokeTokenService = async (payload: RevokeTokenPayload): Promise<void> => {
  await http.post("/tags/revoke", payload);
};

// Takes a card off this number and back to stock, so it can be given away and linked again.
export const unlinkTokenService = async (tag_uid: string): Promise<void> => {
  await http.post("/tags/unlink", { tag_uid });
};
