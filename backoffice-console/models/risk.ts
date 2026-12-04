// A tag frozen by a Redis velocity rule (e.g. too many unconfirmed PIN prompts). Comes with the telemetry.
export interface VelocityAlertModel {
  tag_uid: string;
  // PHYSICAL_TAG, PVC_CARD or VIRTUAL_HCE.
  token_type: string;
  customer_msisdn: string | null;
  failed_prompt_count: number;
  frozen_at: string;
}

// The backend requires an administrative reason, saved to the audit log, to unfreeze a tag.
export interface UnfreezeTagPayload {
  tag_uid: string;
  reason: string;
}
