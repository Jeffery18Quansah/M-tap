// Backoffice staff roles from the admin_users table. Every role can use every console page today.
export type StaffRole = "SUPER_ADMIN" | "OPS" | "COMPLIANCE";

export interface SessionModel {
  id: string;
  email: string;
  // The table has no name column, so this is the part of the email before the @.
  name: string;
  role: StaffRole;
}

export interface SignInPayload {
  email: string;
  password: string;
}

// POST /auth/admin/login answers with a short-lived challenge; the authenticator code is checked against it.
export interface SignInResultModel {
  mfa_required: boolean;
  mfa_challenge_token?: string;
}

export interface VerifyMfaPayload {
  challenge_token: string;
  code: string;
}

// GET /admin/me
export interface StaffApiModel {
  id: string;
  email: string;
  role: StaffRole;
}
