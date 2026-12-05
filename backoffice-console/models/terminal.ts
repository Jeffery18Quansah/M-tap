// From the terminals table, with the merchant it belongs to.
export type TerminalStatus = "ACTIVE" | "PAUSED" | "UNPAIRED" | "INACTIVE";

export interface TerminalModel {
  id: string;
  terminal_identifier: string;
  label: string | null;
  // SoftPOS phones have no MAC address.
  hardware_mac: string | null;
  terminal_type: "ESP32_POD" | "SOFTPOS_ANDROID";
  status: TerminalStatus;
  // The backend's view: active and checked in within the last 2 minutes.
  online: boolean;
  merchant_id: string;
  merchant_code: string;
  business_name: string;
  last_heartbeat: string | null;
  // Which HMAC key the terminal signs with; goes up by one on every rotation.
  key_version: number;
  key_rotated_at: string | null;
  created_at: string;
}

// POST /admin/terminals: binds a pod and returns its HMAC secret.
export interface ProvisionTerminalPayload {
  merchant_id: string;
  terminal_identifier: string;
  hardware_mac: string;
}

// The secret is only ever shown once, right after provisioning or rotating.
export interface TerminalSecretModel {
  terminal: TerminalModel;
  hmac_secret: string;
}

export interface RotateKeyPayload {
  id: string;
}
