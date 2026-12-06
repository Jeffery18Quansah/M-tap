const numberFormatter = new Intl.NumberFormat("en-US");

// 12345 -> "12,345"
export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

// 233241234567 -> "024 ••• 4567" (staff only need enough to recognise a customer, not the full number)
export function maskMsisdn(e164: string): string {
  const local = `0${e164.slice(3)}`;

  return `${local.slice(0, 3)} ••• ${local.slice(-4)}`;
}

const cedisFormatter = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const compactFormatter = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

// 123456 pesewas -> "GH₵ 1,234.56" (the same style as the merchant dashboard and wallet).
// compact: "GH₵ 1.2K", for chart axes. bare: drops the "GH₵ ".
export function formatCedis(pesewas: number, options: { compact?: boolean; bare?: boolean } = {}): string {
  const cedis = pesewas / 100;
  const number = options.compact ? compactFormatter.format(cedis) : cedisFormatter.format(cedis);
  return options.bare ? number : `GH₵ ${number}`;
}
