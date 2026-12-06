// Joins class names, skipping empty ones. The landing has no clsx, and needs nothing more.
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
