import type { ActorType, EntityType } from "@/models/audit";

// The options the Audit logs filters offer: the action names the backend writes (internal/models/models.go).
export const auditActions = [
  "PAYMENT_INITIATED",
  "PAYMENT_SETTLED",
  "PAYMENT_DECLINED",
  "PAYMENT_TIMEOUT",
  "TAG_PAIR_INITIATED",
  "TAG_ACTIVATED",
  "TAG_FROZEN",
  "TAG_UNFROZEN",
  "TAG_REVOKED",
  "TAG_UNLINKED",
  "TAG_RESTORED",
  "SPEND_LIMIT_UPDATED",
  "TOKEN_BATCH_IMPORTED",
  "MERCHANT_REGISTERED",
  "MERCHANT_CREATED",
  "MERCHANT_UPDATED",
  "MERCHANT_KYC_APPROVED",
  "MERCHANT_KYC_REJECTED",
  "MERCHANT_SETTLEMENT_UPDATED",
  "MERCHANT_STAFF_INVITED",
  "MERCHANT_STAFF_UPDATED",
  "MERCHANT_STAFF_REMOVED",
  "TERMINAL_PROVISIONED",
  "TERMINAL_PAIRED",
  "TERMINAL_KEY_ROTATED",
  "TERMINAL_PAUSED",
  "TERMINAL_RESUMED",
  "TERMINAL_UNPAIRED",
  "REVERSE_TAP_CREATED",
  "REVERSE_TAP_CLAIMED",
  "AUTH_FAILED",
];

export const auditEntityTypes: EntityType[] = [
  "CUSTOMER_TAG",
  "CUSTOMER",
  "MERCHANT",
  "MERCHANT_USER",
  "TERMINAL",
  "TOKEN_BATCH",
  "TRANSACTION",
  "REVERSE_TAP_INTENT",
  "ADMIN_USER",
];

export const auditActorTypes: ActorType[] = ["ADMIN", "SYSTEM_RULE", "CUSTOMER", "MERCHANT", "TERMINAL"];

// "TAG_UNFROZEN" -> "Tag unfrozen", for display.
export function humanise(value: string): string {
  const words = value.toLowerCase().replace(/_/g, " ");

  return words[0].toUpperCase() + words.slice(1);
}

const tokenTypeLabels: Record<string, string> = { PVC_CARD: "Card", PHYSICAL_TAG: "Sticker", VIRTUAL_HCE: "Phone" };

// "PVC_CARD" -> "Card"
export function tokenTypeLabel(value: string): string {
  return tokenTypeLabels[value] ?? humanise(value);
}
