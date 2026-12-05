import type { PayoutMethod } from "@/models/payout";

export interface PayoutProvider {
  code: string;
  name: string;
}

// MoMo uses Paystack's network codes. The bank list below is only a fallback: the payout form loads
// the live list from GET /settlement/banks (see useBankProviders), which follows Paystack's own codes.
export const mobileMoneyProviders: PayoutProvider[] = [
  { code: "MTN", name: "MTN MoMo" },
  { code: "VOD", name: "Telecel Cash" },
  { code: "ATL", name: "AirtelTigo Money" },
];

export const bankProviders: PayoutProvider[] = [
  { code: "GH040100", name: "GCB Bank" },
  { code: "GH130100", name: "Ecobank Ghana" },
  { code: "GH240100", name: "Fidelity Bank" },
  { code: "GH190100", name: "Stanbic Bank" },
  { code: "GH030100", name: "Absa Bank Ghana" },
  { code: "GH140100", name: "CalBank" },
  { code: "GH120100", name: "Zenith Bank Ghana" },
];

export const payoutMethodLabels: Record<PayoutMethod, string> = {
  MOMO: "Mobile money",
  BANK: "Bank account",
};

export function providersFor(method: PayoutMethod, banks: PayoutProvider[] = bankProviders): PayoutProvider[] {
  return method === "MOMO" ? mobileMoneyProviders : banks;
}

export function providerName(method: PayoutMethod, code: string, banks: PayoutProvider[] = bankProviders): string {
  return providersFor(method, banks).find((provider) => provider.code === code)?.name ?? code;
}

// MoMo: "024 ••• 4567". Bank: "•••• 6789". Never show the full number on screen.
export function maskPayoutNumber(method: PayoutMethod, accountNumber: string): string {
  if (method === "MOMO") {
    const local = `0${accountNumber.slice(3)}`;
    return `${local.slice(0, 3)} ••• ${local.slice(-4)}`;
  }

  return `•••• ${accountNumber.slice(-4)}`;
}
