// GET /admin/overview: the business at a glance. Money is in pesewas (100 = GHS 1).
export interface OverviewModel {
  generated_at: string;
  range_days: number;
  money: {
    volume_pesewas: number;
    volume_today_pesewas: number;
    // M-Tap's cut of settled payments.
    fees_pesewas: number;
    // GHS 1 for each card a customer links.
    linking_fees_pesewas: number;
    // The same number of days just before this range, for the trend.
    previous_volume_pesewas: number;
    average_payment_pesewas: number;
  };
  taps: {
    total: number;
    settled: number;
    declined: number;
    timed_out: number;
    // Waiting for the customer to approve the prompt right now.
    pending: number;
    // Waiting far longer than a prompt lasts: they never got an answer.
    stuck: number;
    today: number;
    success_rate_bps: number;
  };
  users: { total: number; new_in_range: number; with_card: number; paid_in_range: number };
  // linked_in_range counts linking charges (re-links included), so it can exceed `linked`.
  cards: { linked: number; in_stock: number; frozen: number; linked_in_range: number };
  merchants: { total: number; active: number; awaiting_kyc: number; new_in_range: number };
  pods: { total: number; active: number; online: number };
  daily: { date: string; volume_pesewas: number; taps: number }[];
  top_merchants: { id: string; merchant_code: string; business_name: string; volume_pesewas: number; taps: number }[];
}
