import type { MomoNetwork } from "./linking";

export interface SessionModel {
  phone_number: string;
  // Set when the session comes from linking a first tag; used to pre-select the network next time.
  network?: MomoNetwork;
}

// Result of entering the SMS code. Customers without a linked tag are signed straight back out
// and sent to link one instead (the wallet is only for customers with a tag).
export interface LoginResultModel {
  session: SessionModel | null;
  has_linked_tag: boolean;
}

export interface SpendSummaryModel {
  spent_today_pesewas: number;
  daily_limit_pesewas: number;
}

export interface UpdateDailyLimitPayload {
  daily_limit_pesewas: number;
}

// The details a customer adds in Account > Edit info. Each one is optional ("" when not set).
export interface ProfileModel {
  full_name: string;
  preferred_name: string;
  email: string;
}

export type UpdateProfilePayload = ProfileModel;
