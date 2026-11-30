import type { CreateSubaccountPayload, ResolvePayoutPayload } from "@/models/payout";

import { mockApi } from "@/lib/mock-api";

// PLACEHOLDERS until the live Paystack integration. The real flow will go through our backend
// (never straight from the browser, because it needs the Paystack secret key):
//   1. resolve the MoMo/bank account so the merchant can confirm the name,
//   2. create the Paystack subaccount and save its subaccount_code against the merchant.

export const resolvePayoutAccountService = (payload: ResolvePayoutPayload) => mockApi.resolvePayoutAccount(payload);

export const createSubaccountService = (payload: CreateSubaccountPayload) => mockApi.createSubaccount(payload);
