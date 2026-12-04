import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  verifyLoginOtpService,
  requestLoginOtpService,
  getSessionService,
  signOutService,
} from "@/services/auth";

export const sessionQueryKey = ["session"];

export const useSession = () =>
  useQuery({ queryKey: sessionQueryKey, queryFn: getSessionService, staleTime: Infinity });

export const useRequestLoginOtp = () => useMutation({ mutationFn: requestLoginOtpService });

export const useVerifyLoginOtp = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ phone, otp }: { phone: string; otp: string }) =>
      verifyLoginOtpService(phone, otp),
    // Only a customer with a linked tag ends up signed in (see verifyLoginOtpService).
    onSuccess: (result) => {
      if (result.session) queryClient.setQueryData(sessionQueryKey, result.session);
    },
  });
};

export const useSignOut = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signOutService,
    // Drop every cached query so the next person on this phone sees nothing old.
    onSuccess: () => {
      queryClient.clear();
      queryClient.setQueryData(sessionQueryKey, null);
    },
  });
};
