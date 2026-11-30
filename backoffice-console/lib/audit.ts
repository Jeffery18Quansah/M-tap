import type { ActorType, EntityType } from "@/models/audit";

// The options the Audit logs filters offer. Placeholder list until the backend publishes its action names.
export const auditActions = [
  "TAP_RECEIVED",
  "PAYMENT_SETTLED",
  "TAG_ACTIVATED",
  "TAG_FROZEN",
  "TAG_UNFROZEN",
  "TAG_REVOKED",
  "MERCHANT_REGISTERED",
  "MERCHANT_STATUS_CHANGED",
  "MERCHANT_LOGIN",
  "TERMINAL_PROVISIONED",
  "TERMINAL_KEY_ROTATED",
  "TOKEN_BATCH_UPLOADED",
  "STAFF_LOGIN",
];

export const auditEntityTypes: EntityType[] = ["TAG", "MERCHANT", "TERMINAL", "TOKEN_BATCH", "TRANSACTION", "STAFF"];

export const auditActorTypes: ActorType[] = ["SYSTEM", "STAFF", "CUSTOMER", "MERCHANT", "TERMINAL"];

// "TAG_UNFROZEN" -> "Tag unfrozen", for display.
export function humanise(value: string): string {
  const words = value.toLowerCase().replace(/_/g, " ");

  return words[0].toUpperCase() + words.slice(1);
}
