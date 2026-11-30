import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { SetTerminalPausedPayload, TerminalModel } from "@/models/terminal";

import {
  setTerminalPausedService,
  unpairTerminalService,
  getTerminalsService,
  pairTerminalService,
} from "@/services/terminals";

const terminalsQueryKey = ["terminals"];

// Re-checks every 30 seconds, so Online/Offline stays current without a page refresh.
export const useTerminals = () =>
  useQuery({ queryKey: terminalsQueryKey, queryFn: getTerminalsService, refetchInterval: 30_000 });

export const usePairTerminal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: pairTerminalService,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: terminalsQueryKey }),
  });
};

// Optimistic, like freezing a card in the wallet: the terminal flips to Paused/Active straight away
// and rolls back if the call fails.
export const useSetTerminalPaused = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: setTerminalPausedService,
    onMutate: async ({ id, paused }: SetTerminalPausedPayload) => {
      await queryClient.cancelQueries({ queryKey: terminalsQueryKey });
      const previous = queryClient.getQueryData<TerminalModel[]>(terminalsQueryKey);

      queryClient.setQueryData<TerminalModel[]>(terminalsQueryKey, (terminals) =>
        terminals?.map((terminal) =>
          terminal.id === id ? { ...terminal, status: paused ? "PAUSED" : "ACTIVE" } : terminal,
        ),
      );

      return { previous };
    },
    onError: (_error, _payload, context) => {
      queryClient.setQueryData(terminalsQueryKey, context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: terminalsQueryKey }),
  });
};

export const useUnpairTerminal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: unpairTerminalService,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: terminalsQueryKey }),
  });
};
