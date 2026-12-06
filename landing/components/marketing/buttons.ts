// The wallet's button shapes, shared by every call to action on the page.
const base =
  "group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-medium whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-black/40 focus-visible:outline-none";

export const buttons = {
  // Yellow, for the main action on a light background.
  primary: `${base} bg-brand-yellow text-black hover:bg-brand-yellow/80`,
  // White with a border, for the second action.
  outline: `${base} border border-border-default bg-white text-black shadow-xs hover:bg-neutral-50`,
  // Black, for the main action on a yellow background.
  dark: `${base} bg-black text-white hover:bg-neutral-800`,
};
