const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
});

const dayFormatter = new Intl.DateTimeFormat("en-GB", {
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

// 14:05
export function formatTime(iso: string): string {
  return timeFormatter.format(new Date(iso));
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
