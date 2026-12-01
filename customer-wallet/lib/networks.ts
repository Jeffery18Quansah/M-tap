import type { MomoNetwork } from "@/models/linking";

// The one-off fee that proves a number is the customer's. Not refunded.
export const LINKING_FEE_PESEWAS = 100;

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
