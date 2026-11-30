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
