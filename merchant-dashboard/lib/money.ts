// Money from the backend is always a whole number of pesewas (100 pesewas = GH¢ 1.00).
// These helpers only format or parse text; they never do floating-point maths on amounts.

export function formatPesewas(pesewas: number): string {
  const sign = pesewas < 0 ? "-" : "";
  const absolute = Math.abs(pesewas);
  const cedis = Math.trunc(absolute / 100);
  const remainder = absolute % 100;

  return `${sign}GH¢ ${cedis.toLocaleString("en-US")}.${String(remainder).padStart(2, "0")}`;
}

// "500.00" style text for prefilling an amount input.
export function pesewasToCedisText(pesewas: number): string {
  const cedis = Math.trunc(pesewas / 100);
  const remainder = pesewas % 100;

  return `${cedis}.${String(remainder).padStart(2, "0")}`;
}

// Turns typed cedis ("25", "25.5", "25.50") into pesewas. Returns null for invalid text.
export function cedisTextToPesewas(value: string): number | null {
  const match = value.trim().match(/^(\d{1,7})(?:\.(\d{1,2}))?$/);

  if (!match) {
    return null;
  }

  const cedis = Number(match[1]);
  const fraction = Number((match[2] ?? "").padEnd(2, "0"));

  return cedis * 100 + fraction;
}
