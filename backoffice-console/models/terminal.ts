// hardware_mac, terminal_identifier and last_heartbeat come from the TERMINALS table in the master spec.
export interface TerminalModel {
  id: string;
  terminal_identifier: string;
  hardware_mac: string;
  merchant_code: string;
  business_name: string;
  last_heartbeat: string;
  // Which HMAC key the terminal signs with; goes up by one on every rotation.
  key_version: number;
  key_rotated_at: string;
  created_at: string;
}

// POST /api/v1/admin/terminals (spec; not deployed yet): binds a pod and returns its HMAC secret.
export interface ProvisionTerminalPayload {
  merchant_code: string;
  terminal_identifier: string;
  hardware_mac: string;
}

// The secret is only ever shown once, right after provisioning or rotating.
export interface TerminalSecretModel {
  terminal: TerminalModel;
  hmac_secret: string;
}

// Mock contract: the spec mentions key rotations but no endpoint.
export interface RotateKeyPayload {
  id: string;
}
