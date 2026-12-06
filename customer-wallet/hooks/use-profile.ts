import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getProfileService, updateProfileService } from "@/services/customer";
import type { ProfileModel } from "@/models/customer";

const profileQueryKey = ["profile"];

export const useProfile = () =>
  useQuery({ queryKey: profileQueryKey, queryFn: getProfileService, staleTime: 5 * 60 * 1000 });

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProfileService,
    onSuccess: (profile) => queryClient.setQueryData(profileQueryKey, profile),
  });
};

// What the Wallet calls you: the name you chose, else the first part of your full name, else nothing.
export function nameToCall(profile: ProfileModel | undefined): string {
  if (!profile) return "";
  return profile.preferred_name || profile.full_name.split(" ")[0] || "";
}
