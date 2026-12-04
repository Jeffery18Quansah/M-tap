import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getSessionService, signInService, signOutService, verifyMfaService } from "@/services/auth";

export const sessionQueryKey = ["session"];

// Checked again every 5 minutes, so a disabled account or an expired session sends the person to sign in.
export const useSession = () =>
  useQuery({ queryKey: sessionQueryKey, queryFn: getSessionService, staleTime: 5 * 60_000 });

export const useSignIn = () => useMutation({ mutationKey: ["sign-in"], mutationFn: signInService });

export const useVerifyMfa = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["sign-in", "mfa"],
    mutationFn: verifyMfaService,
    onSuccess: (session) => queryClient.setQueryData(sessionQueryKey, session),
  });
};

export const useSignOut = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signOutService,
    // Drop every cached query so the next person at this desk sees nothing old,
    // even if the logout call itself failed (the session may already be gone).
    onSettled: () => {
      queryClient.clear();
      queryClient.setQueryData(sessionQueryKey, null);
    },
  });
};
