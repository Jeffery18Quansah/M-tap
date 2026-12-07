import type { MomoNetwork } from "@/models/linking";

// The one-off fee that proves a number is the customer's. Not refunded.
export const LINKING_FEE_PESEWAS = 100;
export const LINKING_FEE_TEXT = "GH₵ 1.00";

export interface NetworkOption {
  value: MomoNetwork;
  label: string;
  logo: string;
  // Background behind the logo, so each mark sits on its own brand colour.
  tile: string;
}

export const networks: NetworkOption[] = [
  { value: "MTN", label: "MTN MoMo", logo: "/networks/mtn.svg", tile: "bg-[#FFCB05]" },
  { value: "TELECEL", label: "Telecel Cash", logo: "/networks/telecel.png", tile: "bg-white" },
  { value: "AT", label: "AT Money", logo: "/networks/at.png", tile: "bg-white" },
];

export function networkLabel(network: MomoNetwork): string {
  return networks.find((option) => option.value === network)?.label ?? network;
}

// Ghana's mobile prefixes, after the leading 0. The backend charges the network the prefix names, so the
// network chosen must match it. Keep in step with ghanaPrefixProvider in the backend.
const prefixNetwork: Record<string, MomoNetwork> = {
  "24": "MTN", "25": "MTN", "53": "MTN", "54": "MTN", "55": "MTN", "59": "MTN",
  "20": "TELECEL", "50": "TELECEL",
  "26": "AT", "27": "AT", "56": "AT", "57": "AT",
};

// The network a number belongs to, from its prefix. Accepts 024 123 4567, +233 24 123 4567 or 233241234567.
export function networkForPhone(phone: string): MomoNetwork | null {
  const digits = phone.replace(/\D/g, "");
  const local = digits.startsWith("233") ? digits.slice(3) : digits.startsWith("0") ? digits.slice(1) : digits;

  return prefixNetwork[local.slice(0, 2)] ?? null;
}

// Why this number and network can't go together, or null when they can.
export function networkMismatch(phone: string, network: MomoNetwork | null | undefined): string | null {
  const actual = networkForPhone(phone);
  if (!actual || !network || actual === network) return null;
  const digits = phone.replace(/\D/g, "");
  const local = digits.startsWith("233") ? digits.slice(3) : digits.startsWith("0") ? digits.slice(1) : digits;

  return `0${local.slice(0, 2)} numbers are on ${networkLabel(actual)}, not ${networkLabel(network)}. Choose ${networkLabel(actual)}, or check the number.`;
}

