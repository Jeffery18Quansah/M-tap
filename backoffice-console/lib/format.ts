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

const cedisFormatter = new Intl.NumberFormat("en-GH", { style: "currency", currency: "GHS", currencyDisplay: "code" });
const compactCedisFormatter = new Intl.NumberFormat("en-GH", {
  style: "currency",
  currency: "GHS",
  currencyDisplay: "code",
  notation: "compact",
  maximumFractionDigits: 1,
});

// 123456 pesewas -> "GHS 1,234.56". compact: "GHS 1.2K", for chart axes and tight tiles.
export function formatCedis(pesewas: number, options: { compact?: boolean } = {}): string {
  const cedis = pesewas / 100;
  return (options.compact ? compactCedisFormatter : cedisFormatter).format(cedis).replace(/\u00a0/g, " ");
}
