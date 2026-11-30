// Backoffice staff. The spec requires RBAC + mandatory MFA; roles here are a mock until the backend defines them.
export type StaffRole = "OPS_ADMIN" | "COMPLIANCE" | "ENGINEER";

export interface SessionModel {
  email: string;
  name: string;
  role: StaffRole;
}

export interface SignInPayload {
  email: string;
  password: string;
}

export interface VerifyMfaPayload {
  email: string;
  code: string;
}
