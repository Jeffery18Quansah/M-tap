const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
});

const timeWithSecondsFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

const dayFormatter =new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
});

const longDateFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const shortDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

// 3 Nov 2026
export function formatDate(iso: string): string {
  return shortDateFormatter.format(new Date(iso));
}

// "Just now", "45 s ago", "12 min ago", "3 h ago", or "3 Nov 2026" for anything older than a day.
export function formatLastSeen(iso: string, now: number): string {
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));

  if (seconds < 10) return "Just now";
  if (seconds < 60) return `${seconds} s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86_400) return `${Math.floor(seconds / 3600)} h ago`;

  return formatDate(iso);
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function isToday(iso: string): boolean {
  return startOfDay(new Date(iso)) === startOfDay(new Date());
}

// "Today", "Yesterday" or "Mon, 23 Nov"
export function formatDayHeading(iso: string): string {
  const dayDifference = Math.round(
    (startOfDay(new Date()) - startOfDay(new Date(iso))) / 86_400_000,
  );

  if (dayDifference === 0) return "Today";
  if (dayDifference === 1) return "Yesterday";

  return dayFormatter.format(new Date(iso));
}

// 14:05, or 14:05:32 with seconds
export function formatTime(iso: string, withSeconds = false): string {
  return (withSeconds ? timeWithSecondsFormatter : timeFormatter).format(new Date(iso));
}

// "Today, 14:05" or "Mon, 23 Nov, 14:05"
export function formatDayAndTime(iso: string): string {
  return `${formatDayHeading(iso)}, ${timeFormatter.format(new Date(iso))}`;
}

// "Saturday 28 November"
export function formatLongDate(date: Date): string {
  return longDateFormatter.format(date);
}

// "Good morning" / "Good afternoon" / "Good evening"
export function greetingFor(date: Date): string {
  const hour = date.getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
}
