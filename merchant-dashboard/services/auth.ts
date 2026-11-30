import { mockApi } from "@/lib/mock-api";

// Mock: the backend has no merchant login endpoint yet.

export const requestLoginOtpService = () => mockApi.requestLoginOtp();

export const verifyLoginOtpService = (phone_number: string, otp: string) =>
  mockApi.verifyLoginOtp(phone_number, otp);

export const getSessionService = () => mockApi.getSession();

export const signOutService = () => mockApi.signOut();
