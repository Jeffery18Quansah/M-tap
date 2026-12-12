import { useMutation, useQuery } from "@tanstack/react-query";

import { checkTagService, getLinkingStatusService, startLinkingService, submitLinkingCodeService } from "@/services/linking";

export const useCheckTag = () => useMutation({ mutationFn: checkTagService });

export const useStartLinking = () => useMutation({ mutationFn: startLinkingService });

export const useSubmitLinkingCode = () => useMutation({ mutationFn: submitLinkingCodeService });

// Checks every 2 seconds while the customer approves the GH₵ 1.00 prompt, then stops.
export const useLinkingStatus = (reference: string | null) =>
  useQuery({
    queryKey: ["linking", reference],
    queryFn: () => getLinkingStatusService(reference ?? ""),
    enabled: Boolean(reference),
    refetchInterval: (query) => (!query.state.data || query.state.data.status === "AWAITING_APPROVAL" ? 2000 : false),
  });
