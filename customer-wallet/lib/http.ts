import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

// Requests stay on this app's origin; next.config.ts rewrites /api/v1/* to the Go backend,
// so the backend's HttpOnly session cookies are sent automatically.
export const http = axios.create({
  baseURL: "/api/v1",
});

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

// Calls whose 401 means "wrong code" or "not signed in", not "access token expired".
const NO_REFRESH_PREFIXES = ["/auth/", "/tags/verify-otp"];

let refreshInFlight: Promise<unknown> | null = null;

// The access cookie lasts ~15 minutes. On a 401, swap the refresh cookie for a new pair once,
// then replay the request. Concurrent 401s share one refresh call.
http.interceptors.response.use(undefined, async (error: AxiosError) => {
  const original = error.config as RetriableConfig | undefined;
  const url = original?.url ?? "";

  if (
    error.response?.status !== 401 ||
    !original ||
    original._retried ||
    NO_REFRESH_PREFIXES.some((prefix) => url.startsWith(prefix))
  ) {
    throw error;
  }

  original._retried = true;
  refreshInFlight ??= http.post("/auth/refresh").finally(() => {
    refreshInFlight = null;
  });
  await refreshInFlight;

  return http(original);
});

export function isUnauthorized(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 401;
}

export function isNotFound(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 404;
}
