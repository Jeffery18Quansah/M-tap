import type { ProvisionTerminalPayload, RotateKeyPayload } from "@/models/terminal";
import type { RegisterMerchantPayload, SetMerchantStatusPayload } from "@/models/merchant";
import type { UnfreezeTagPayload } from "@/models/risk";
import type { TokenBatchPayload } from "@/models/token";
import type { AuditQueryModel } from "@/models/audit";

import { mockApi } from "@/lib/mock-api";

// Every call here is a MOCK until the backend ships. The spec's admin endpoints are noted where they exist.

// GET /api/v1/admin/telemetry
export const getTelemetryService = () => mockApi.getTelemetry();

// Not in the spec: velocity-frozen tags and unfreezing them (with a logged reason).
export const getAlertsService = () => mockApi.getAlerts();
export const unfreezeTagService = (payload: UnfreezeTagPayload) => mockApi.unfreezeTag(payload);

// POST /api/v1/admin/merchants (listing and status changes aren't in the spec yet)
export const getMerchantsService = () => mockApi.getMerchants();
export const registerMerchantService = (payload: RegisterMerchantPayload) => mockApi.registerMerchant(payload);
export const setMerchantStatusService = (payload: SetMerchantStatusPayload) => mockApi.setMerchantStatus(payload);

// POST /api/v1/admin/terminals (listing and key rotation aren't in the spec yet)
export const getTerminalsService = () => mockApi.getTerminals();
export const provisionTerminalService = (payload: ProvisionTerminalPayload) => mockApi.provisionTerminal(payload);
export const rotateTerminalKeyService = (payload: RotateKeyPayload) => mockApi.rotateTerminalKey(payload);

// POST /api/v1/admin/tokens/batch (inventory, batch history and UID lookup aren't in the spec yet)
export const getTokenInventoryService = () => mockApi.getTokenInventory();
export const getTokenBatchesService = () => mockApi.getTokenBatches();
export const uploadTokenBatchService = (payload: TokenBatchPayload) => mockApi.uploadTokenBatch(payload);
export const lookupTagService = (tagUid: string) => mockApi.lookupTag(tagUid);

// GET /api/v1/admin/audit-logs
export const getAuditLogsService = (query: AuditQueryModel, cursor: string | null) => mockApi.getAuditLogs(query, cursor);
