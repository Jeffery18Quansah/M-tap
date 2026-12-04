// Columns from the append-only audit_logs table.
export type ActorType = "ADMIN" | "SYSTEM_RULE" | "CUSTOMER" | "MERCHANT" | "TERMINAL";

export type EntityType =
  | "CUSTOMER_TAG"
  | "CUSTOMER"
  | "MERCHANT"
  | "MERCHANT_USER"
  | "TERMINAL"
  | "TOKEN_BATCH"
  | "TRANSACTION"
  | "REVERSE_TAP_INTENT"
  | "ADMIN_USER";

export interface AuditLogModel {
  id: string;
  created_at: string;
  actor_type: ActorType;
  actor_id: string | null;
  // The staff email for actions taken in this console.
  actor_label: string | null;
  action: string;
  entity_type: EntityType;
  entity_id: string;
  // The JSONB metadata column.
  metadata: Record<string, unknown>;
}

// GET /admin/audit-logs. Every filter is optional.
export interface AuditQueryModel {
  // An entity ID, merchant code, terminal identifier or staff email.
  q?: string;
  entity_type?: EntityType;
  action?: string;
  actor_type?: ActorType;
  from?: string;
  to?: string;
}

export interface AuditPageModel {
  items: AuditLogModel[];
  next_page: number | null;
}
