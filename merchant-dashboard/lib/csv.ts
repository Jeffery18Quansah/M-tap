import type { TapModel } from "@/models/tap";

import { pesewasToCedisText } from "./money";

// Column names exactly as the spec lists them for the reconciliation report.
const CSV_HEADERS = ["Timestamp", "Reference", "Terminal", "Network", "Amount_GHS", "Status"];

// Wrap a value in quotes if it contains a comma, quote or line break (standard CSV rules).
function escapeCsvValue(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

// Builds the report CSV. Amounts are written from whole pesewas as text ("25.00"),
// so no floating-point maths touches the money.
export function buildCsv(taps: TapModel[]): string {
  const rows = taps.map((tap) => [
    tap.created_at,
    tap.reference,
    tap.terminal_id,
    tap.network,
    pesewasToCedisText(tap.amount_pesewas),
    tap.settlement_state,
  ]);

  return [CSV_HEADERS, ...rows].map((row) => row.map(escapeCsvValue).join(",")).join("\r\n");
}
