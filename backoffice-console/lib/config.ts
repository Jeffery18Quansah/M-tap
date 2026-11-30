// Address of the Asynqmon UI for deep queue inspection (the spec asks for a direct link).
// Set NEXT_PUBLIC_ASYNQMON_URL in .env.local; it's a URL, not a secret, so NEXT_PUBLIC_ is fine.
export const ASYNQMON_URL = process.env.NEXT_PUBLIC_ASYNQMON_URL ?? "";
