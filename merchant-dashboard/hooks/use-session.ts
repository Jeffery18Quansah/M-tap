import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  verifyLoginOtpService,
  requestLoginOtpService,
  requestRegisterOtpService,
  getSessionService,
  signOutService,
  registerMerchantService,
} from "@/services/auth";

export const sessionQueryKey = ["session"];

// Re-read now and then, so a role change or a payout account approved by M-Tap shows up.
export const useSession = () =>
  useQuery({ queryKey: sessionQueryKey, queryFn: getSessionService, staleTime: 5 * 60_000 });

export const useRequestLoginOtp = () => useMutation({ mutationFn: requestLoginOtpService });

export const useRequestRegisterOtp = () => useMutation({ mutationFn: requestRegisterOtpService });

export const useVerifyLoginOtp = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ phone, otp }: { phone: string; otp: string }) =>
      verifyLoginOtpService(phone, otp),
    onSuccess: (session) => queryClient.setQueryData(sessionQueryKey, session),
  });
};

export const useRegisterMerchant = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: registerMerchantService,
    onSuccess: (session) => queryClient.setQueryData(sessionQueryKey, session),
  });
};

export const useSignOut = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signOutService,
    // Drop every cached query so the next person on this phone sees nothing old.
    // Clear local data even if the network call failed; the cookies expire on their own.
    onSettled: () => {
      queryClient.clear();
      queryClient.setQueryData(sessionQueryKey, null);
    },
  });
};
