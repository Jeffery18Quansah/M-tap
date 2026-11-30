import Image from "next/image";

import { cn } from "@/lib/utils";

const LOGO_WIDTH = 1154;
const LOGO_HEIGHT = 318;

interface LogoInterface {
  // Always use the white-lettering version (for dark panels like the sidebar).
  onDark?: boolean;
  // Set the size with a height class, e.g. "h-8".
  className?: string;
}

// The official M-Tap logo. Its "-Tap" lettering is black, so dark backgrounds
// (the sidebar, or the whole app in dark mode) use a copy with white lettering.
export default function Logo({ onDark = false, className }: LogoInterface) {
  return (
    <span className={cn("inline-flex h-8 shrink-0", className)}>
      <Image
        src="/brand/mtap-logo.png"
        alt="M-Tap"
        width={LOGO_WIDTH}
        height={LOGO_HEIGHT}
        priority
        className={cn("h-full w-auto", onDark ? "hidden" : "dark:hidden")}
      />
      <Image
        src="/brand/mtap-logo-light.png"
        alt="M-Tap"
        width={LOGO_WIDTH}
        height={LOGO_HEIGHT}
        priority
        className={cn("h-full w-auto", onDark ? "block" : "hidden dark:block")}
      />
    </span>
  );
}
