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

// Splits digits into groups of the given sizes, dropping any extra digits.
function groupDigits(digits: string, sizes: number[]): string {
  const parts: string[] = [];
  let start = 0;
  for (const size of sizes) {
    if (start >= digits.length) break;
    parts.push(digits.slice(start, start + size));
    start += size;
  }
  return parts.join(" ");
}

// As typed: "024 123 4567", "+233 24 123 4567" or "24 123 4567", capped at a whole Ghana number.
export function formatPhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("233")) {
    const rest = groupDigits(digits.slice(3), [2, 3, 4]);
    return `${raw.trimStart().startsWith("+") ? "+" : ""}233${rest ? ` ${rest}` : ""}`;
  }
  if (digits.startsWith("0")) return groupDigits(digits, [3, 3, 4]);
  return groupDigits(digits, [2, 3, 4]);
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
