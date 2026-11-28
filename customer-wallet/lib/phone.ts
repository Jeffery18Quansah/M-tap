// Converts what a person types (024 123 4567, +233 24 123 4567, 241234567)
// into the E.164 format the backend expects: 233XXXXXXXXX. Returns null if invalid.
export function toGhanaE164(input: string): string | null {
  const digits = input.replace(/\D/g, "");

  if (digits.length === 12 && digits.startsWith("233")) {
    return digits;
  }

  if (digits.length === 10 && digits.startsWith("0")) {
    return `233${digits.slice(1)}`;
  }

  if (digits.length === 9) {
    return `233${digits}`;
  }

  return null;
}

// 233241234567 -> 024 123 4567
export function formatLocalPhone(e164: string): string {
  const local = `0${e164.slice(3)}`;

  return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
}

// 233241234567 -> +233 24 ••• 4567
export function maskPhone(e164: string): string {
  return `+233 ${e164.slice(3, 5)} ••• ${e164.slice(-4)}`;
}
