import type { SessionModel, SignInPayload, SignInResultModel, StaffApiModel, VerifyMfaPayload } from "@/models/staff";

import { http, isUnauthorized } from "@/lib/http";

export function toSession(staff: StaffApiModel): SessionModel {
  return { ...staff, name: staff.email.split("@")[0] };
}

// Step 1: email and password. Staff accounts always need the authenticator code next.
export const signInService = async (payload: SignInPayload): Promise<SignInResultModel> => {
  const { data } = await http.post<SignInResultModel>("/auth/admin/login", payload);

  if (!data.mfa_required || !data.mfa_challenge_token) {
    // The console's API calls all need a two-step session, so an account without MFA can't use it.
    throw new Error("Two-step sign-in isn't set up for this account. Ask an administrator to turn it on.");
  }

  return data;
};

// Step 2: the 6-digit code. The backend sets the session cookies; then we ask who signed in.
export const verifyMfaService = async ({ challenge_token, code }: VerifyMfaPayload): Promise<SessionModel> => {
  await http.post("/auth/admin/verify-mfa", { mfa_challenge_token: challenge_token, totp_code: code });
  const { data } = await http.get<StaffApiModel>("/admin/me");

  return toSession(data);
};

// null means "not signed in" (or signed in without the two-step check), so the guard sends people to /login.
export const getSessionService = async (): Promise<SessionModel | null> => {
  try {
    const { data } = await http.get<StaffApiModel>("/admin/me");
    return toSession(data);
  } catch (error) {
    if (isUnauthorized(error) || isMfaMissing(error)) return null;
    throw error;
  }
};

export const signOutService = async () => {
  await http.post("/auth/logout");
};

function isMfaMissing(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    (error as { response?: { data?: { error?: string } } }).response?.data?.error === "MFA_VERIFICATION_REQUIRED"
  );
}
