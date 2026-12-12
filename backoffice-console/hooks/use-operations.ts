import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";

import type { AuditQueryModel } from "@/models/audit";
import type { TokenListQueryModel } from "@/models/token";

import {
  getTokenInventoryService,
  provisionTerminalService,
  rotateTerminalKeyService,
  setMerchantStatusService,
  registerMerchantService,
  uploadTokenBatchService,
  getTelemetryService,
  getMerchantsService,
  getTerminalsService,
  getAuditLogsService,
  unfreezeTagService,
  revealGhanaCardService,
  revokeTagService,
  restoreTagService,
  lookupTagService,
  getOverviewService,
  getNotificationsService,
  markNotificationsReadService,
  getTokenListService,
} from "@/services/operations";

const keys = {
  telemetry: ["telemetry"],
  merchants: ["merchants"],
  terminals: ["terminals"],
  inventory: ["tokens", "inventory"],
  tokenList: ["tokens", "list"],
  overview: ["overview"],
  notifications: ["notifications"],
  audit: ["audit"],
};

// Every staff action is written to the audit log, so refresh it alongside whatever changed.
const refresh = (queryClient: QueryClient, ...queryKeys: string[][]) => {
  [...queryKeys, keys.audit].forEach((queryKey) => queryClient.invalidateQueries({ queryKey }));
};

// ---------------------------------------------------------------- overview

export const useOverview = (days: number) =>
  useQuery({
    queryKey: [...keys.overview, days],
    queryFn: () => getOverviewService(days),
    refetchInterval: 60_000,
    placeholderData: keepPreviousData,
  });

// ---------------------------------------------------------------- notifications

export const useNotifications = () =>
  useQuery({ queryKey: keys.notifications, queryFn: getNotificationsService, refetchInterval: 30_000 });

export const useMarkNotificationsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markNotificationsReadService,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.notifications }),
  });
};

// ---------------------------------------------------------------- system

// Live-ish: refreshes every 10 seconds while the page is open.
export const useTelemetry = () =>
  useQuery({
    queryKey: keys.telemetry,
    queryFn: getTelemetryService,
    refetchInterval: 10_000,
    select: (data) => data.telemetry,
  });

// ---------------------------------------------------------------- risk

// Frozen tags arrive with the telemetry, so the Overview banner and the Risk page share one request.
export const useAlerts = () =>
  useQuery({
    queryKey: keys.telemetry,
    queryFn: getTelemetryService,
    refetchInterval: 10_000,
    select: (data) => data.alerts,
  });

export const useUnfreezeTag = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: unfreezeTagService,
    onSuccess: () => refresh(queryClient, keys.telemetry, keys.inventory, keys.tokenList),
  });
};

// ---------------------------------------------------------------- merchants

export const useMerchants = () => useQuery({ queryKey: keys.merchants, queryFn: getMerchantsService });

export const useRegisterMerchant = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: registerMerchantService,
    onSuccess: () => refresh(queryClient, keys.merchants),
  });
};

export const useSetMerchantStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: setMerchantStatusService,
    onSuccess: () => refresh(queryClient, keys.merchants),
  });
};

// ---------------------------------------------------------------- terminals

export const useTerminals = () =>
  useQuery({ queryKey: keys.terminals, queryFn: getTerminalsService, refetchInterval: 30_000 });

export const useProvisionTerminal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: provisionTerminalService,
    onSuccess: () => refresh(queryClient, keys.terminals, keys.merchants),
  });
};

export const useRotateTerminalKey = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: rotateTerminalKeyService,
    onSuccess: () => refresh(queryClient, keys.terminals),
  });
};

// ---------------------------------------------------------------- tokens

export const useTokenList = (query: TokenListQueryModel) =>
  useQuery({
    queryKey: [...keys.tokenList, query],
    queryFn: () => getTokenListService(query),
    placeholderData: keepPreviousData,
  });

export const useTokenInventory = () => useQuery({ queryKey: keys.inventory, queryFn: getTokenInventoryService });

// The newest 20 batches come with the inventory counts.
export const useTokenBatches = () =>
  useQuery({ queryKey: keys.inventory, queryFn: getTokenInventoryService, select: (data) => data.batches });

export const useUploadTokenBatch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadTokenBatchService,
    onSuccess: () => refresh(queryClient, keys.inventory, keys.tokenList),
  });
};

export const useRevokeTag = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: revokeTagService,
    onSuccess: (_, { tag_uid }) => refresh(queryClient, keys.telemetry, keys.inventory, keys.tokenList, ["tokens", "lookup", tag_uid]),
  });
};

export const useRestoreTag = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: restoreTagService,
    onSuccess: (_, { tag_uid }) => refresh(queryClient, keys.telemetry, keys.inventory, keys.tokenList, ["tokens", "lookup", tag_uid]),
  });
};

// Not cached: the number lives only in the component that asked for it.
export const useRevealGhanaCard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: revealGhanaCardService,
    // Each view is a new audit entry.
    onSuccess: () => refresh(queryClient),
  });
};

export const useTagLookup = (tagUid: string | null) =>
  useQuery({
    queryKey: ["tokens", "lookup", tagUid],
    queryFn: () => lookupTagService(tagUid ?? ""),
    enabled: Boolean(tagUid),
  });

// ---------------------------------------------------------------- audit

// One page of 25 at a time with "Load more"; changing a filter starts again from the newest.
export const useAuditLogs = (query: AuditQueryModel) =>
  useInfiniteQuery({
    queryKey: [...keys.audit, query],
    queryFn: ({ pageParam }) => getAuditLogsService(query, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.next_page,
    // Keeps the current rows on screen while a new filter loads, instead of flashing a skeleton.
    placeholderData: keepPreviousData,
  });
