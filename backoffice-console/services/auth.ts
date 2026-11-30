import type { SignInPayload, VerifyMfaPayload } from "@/models/staff";

import { mockApi } from "@/lib/mock-api";

// Mock: no staff login endpoint yet. The spec requires mandatory MFA (and IP/VPN restrictions,
// which belong at the network level, not in this app).

export const signInService = (payload: SignInPayload) => mockApi.signIn(payload);

export const verifyMfaService = (payload: VerifyMfaPayload) => mockApi.verifyMfa(payload);

export const getSessionService = () => mockApi.getSession();

export const signOutService = () => mockApi.signOut();
