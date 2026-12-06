export type NotificationKind = "merchant" | "card" | "security" | "stock" | "system";

// GET /admin/notifications
export interface NotificationModel {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  // A console page to open, e.g. /merchants?status=PENDING_KYC.
  href: string;
  created_at: string;
  unread: boolean;
  // Still true right now (a KYC queue, pods offline), rather than something that happened.
  ongoing: boolean;
}

export interface NotificationFeedModel {
  items: NotificationModel[];
  unread_count: number;
}
