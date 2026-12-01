import { mockApi } from "@/lib/mock-api";

// Mock: the backend has no customer login endpoint yet.

export const requestLoginOtpService = (phone_number: string) => mockApi.requestLoginOtp(phone_number);

export const verifyLoginOtpService = (phone_number: string, otp: string) =>
  mockApi.verifyLoginOtp(phone_number, otp);

export const getSessionService = () => mockApi.getSession();

export const signOutService = () => mockApi.signOut();
