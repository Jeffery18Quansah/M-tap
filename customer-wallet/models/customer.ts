import type { MomoNetwork } from "./linking";

export interface SessionModel {
  phone_number: string;
  // Set when the session comes from linking a first tag; used to pre-select the network next time.
  network?: MomoNetwork;
}

// Mock contract: the sign-in step first checks whether this number has a tag linked.
// Customers without one are sent to link a tag instead (they can't sign in yet).
export interface LoginCheckModel {
  has_linked_tag: boolean;
}

export interface SpendSummaryModel {
  spent_today_pesewas: number;
  daily_limit_pesewas: number;
}

export interface UpdateDailyLimitPayload {
  daily_limit_pesewas: number;
}
