import type { MomoNetwork } from "@/models/linking";

import { detectMno } from "@/lib/utils/phone";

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

// A best guess from the number's prefix. Numbers can move between networks, so it's only a starting point.
export function guessNetwork(phone: string): MomoNetwork | null {
  const code = detectMno(phone).code;

  return code === "UNKNOWN" ? null : code;
}
