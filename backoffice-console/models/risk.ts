// A tag auto-frozen by a Redis velocity rule (e.g. 3 unconfirmed PIN prompts in 10 minutes).
// Mock shape: the spec describes the alert but no endpoint for it.
export interface VelocityAlertModel {
  id: string;
  tag_uid: string;
  customer_msisdn: string;
  merchant_code: string;
  business_name: string;
  rule: string;
  failed_prompt_count: number;
  triggered_at: string;
}

// The spec requires an administrative reason, logged to the database, to unfreeze a tag.
export interface UnfreezeTagPayload {
  alert_id: string;
  tag_uid: string;
  reason: string;
}
