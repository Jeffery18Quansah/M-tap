export interface SessionModel {
  phone_number: string;
}

export interface SpendSummaryModel {
  spent_today_pesewas: number;
  daily_limit_pesewas: number;
}

export interface UpdateDailyLimitPayload {
  daily_limit_pesewas: number;
}
