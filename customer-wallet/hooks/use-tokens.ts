import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { FreezeTokenPayload, TokenModel } from "@/models/token";

import {
  setTokenFrozenService,
  revokeTokenService,
  unlinkTokenService,
  getTokensService,
} from "@/services/tags";

export const tokensQueryKey = ["tokens"];

export const useTokens = () => useQuery({ queryKey: tokensQueryKey, queryFn: getTokensService });

// Optimistic: the card flips to Frozen/Active straight away and rolls back if the call fails.
export const useSetTokenFrozen = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: setTokenFrozenService,
    onMutate: async ({ tag_uid, frozen }: FreezeTokenPayload) => {
      await queryClient.cancelQueries({ queryKey: tokensQueryKey });
      const previous = queryClient.getQueryData<TokenModel[]>(tokensQueryKey);

      queryClient.setQueryData<TokenModel[]>(tokensQueryKey, (tokens) =>
        tokens?.map((token) =>
          token.tag_uid === tag_uid ? { ...token, status: frozen ? "FROZEN" : "ACTIVE" } : token,
        ),
      );

      return { previous };
    },
    onError: (_error, _payload, context) => {
      queryClient.setQueryData(tokensQueryKey, context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: tokensQueryKey }),
  });
};

export const useUnlinkToken = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: unlinkTokenService,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tokensQueryKey }),
  });
};

export const useRevokeToken = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: revokeTokenService,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tokensQueryKey }),
  });
};
