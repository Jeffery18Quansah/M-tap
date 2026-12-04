import type { LoginResultModel, SessionModel } from "@/models/customer";
import type { TokenModel } from "@/models/token";

import { http, isUnauthorized } from "@/lib/http";

interface ApiProfile {
  phone_number: string;
}

export const requestLoginOtpService = async (phone_number: string): Promise<void> => {
  await http.post("/auth/customer/request-otp", { phone_number });
};

// Signs in (the backend sets HttpOnly session cookies), then checks the customer has a linked tag.
export const verifyLoginOtpService = async (phone_number: string, otp: string): Promise<LoginResultModel> => {
  await http.post("/auth/customer/verify-otp", { phone_number, otp });

  const { data } = await http.get<{ tokens: Pick<TokenModel, "status">[] }>("/customer/tags");
  const hasLinkedTag = data.tokens.some((token) => token.status === "ACTIVE" || token.status === "FROZEN");

  if (!hasLinkedTag) {
    await http.post("/auth/logout").catch(() => undefined);
    return { session: null, has_linked_tag: false };
  }

  return { session: { phone_number }, has_linked_tag: true };
};

// The session lives in HttpOnly cookies, so ask the backend who we are. Signed out -> null.
export const getSessionService = async (): Promise<SessionModel | null> => {
  try {
    const { data } = await http.get<ApiProfile>("/customer/me");
    return { phone_number: data.phone_number };
  } catch (error) {
    if (isUnauthorized(error)) return null;
    throw error;
  }
};

export const signOutService = async (): Promise<void> => {
  await http.post("/auth/logout");
};
