import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getSessionService, signInService, signOutService, verifyMfaService } from "@/services/auth";

export const sessionQueryKey = ["session"];

export const useSession = () =>
  useQuery({ queryKey: sessionQueryKey, queryFn: getSessionService, staleTime: Infinity });

export const useSignIn = () => useMutation({ mutationFn: signInService });

export const useVerifyMfa = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: verifyMfaService,
    onSuccess: (session) => queryClient.setQueryData(sessionQueryKey, session),
  });
};

export const useSignOut = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signOutService,
    // Drop every cached query so the next person at this desk sees nothing old.
    onSuccess: () => {
      queryClient.clear();
      queryClient.setQueryData(sessionQueryKey, null);
    },
  });
};
