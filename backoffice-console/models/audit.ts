// Columns from the append-only audit_logs table in the spec.
export type ActorType = "SYSTEM" | "STAFF" | "CUSTOMER" | "MERCHANT" | "TERMINAL";

export type EntityType = "TAG" | "MERCHANT" | "TERMINAL" | "TOKEN_BATCH" | "TRANSACTION" | "STAFF";

export interface AuditLogModel {
  id: string;
  created_at: string;
  actor_type: ActorType;
  actor_id: string;
  action: string;
  entity_type: EntityType;
  entity_id: string;
  // The JSONB metadata column.
  metadata: Record<string, unknown>;
}

// GET /api/v1/admin/audit-logs (spec; not deployed yet). Every filter is optional.
export interface AuditQueryModel {
  entity_type?: EntityType;
  entity_id?: string;
  action?: string;
  actor_type?: ActorType;
  from?: string;
  to?: string;
}

export interface AuditPageModel {
  items: AuditLogModel[];
  next_cursor: string | null;
}
