import type { PayoutMethod } from "@/models/payout";

export interface PayoutProvider {
  code: string;
  name: string;
}

// PLACEHOLDER lists. With the live integration these come from Paystack
// (its bank list for Ghana, which includes the mobile money providers) instead of being hard-coded.
export const mobileMoneyProviders: PayoutProvider[] = [
  { code: "MTN", name: "MTN MoMo" },
  { code: "VOD", name: "Telecel Cash" },
  { code: "ATL", name: "AirtelTigo Money" },
];

export const bankProviders: PayoutProvider[] = [
  { code: "GCB", name: "GCB Bank" },
  { code: "ECO", name: "Ecobank Ghana" },
  { code: "FID", name: "Fidelity Bank" },
  { code: "STB", name: "Stanbic Bank" },
  { code: "ABS", name: "Absa Bank Ghana" },
  { code: "CAL", name: "CalBank" },
];

export const payoutMethodLabels: Record<PayoutMethod, string> = {
  MOMO: "Mobile money",
  BANK: "Bank account",
};

export function providersFor(method: PayoutMethod): PayoutProvider[] {
  return method === "MOMO" ? mobileMoneyProviders : bankProviders;
}

export function providerName(method: PayoutMethod, code: string): string {
  return providersFor(method).find((provider) => provider.code === code)?.name ?? code;
}

// MoMo: "024 ••• 4567". Bank: "•••• 6789". Never show the full number on screen.
export function maskPayoutNumber(method: PayoutMethod, accountNumber: string): string {
  if (method === "MOMO") {
    const local = `0${accountNumber.slice(3)}`;
    return `${local.slice(0, 3)} ••• ${local.slice(-4)}`;
  }

  return `•••• ${accountNumber.slice(-4)}`;
}
