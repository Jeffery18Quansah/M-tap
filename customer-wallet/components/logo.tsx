import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

const LOGO_WIDTH = 1154;
const LOGO_HEIGHT = 318;

interface LogoInterface {
  // Always use the white-lettering version (for dark panels like the sidebar).
  onDark?: boolean;
  // Set the size with a height class, e.g. "h-8".
  className?: string;
  // Where clicking the logo goes. Leave out for a logo that isn't a link (e.g. the loading screen).
  href?: string;
}

// The official M-Tap logo. Its "-Tap" lettering is black, so dark backgrounds
// (the sidebar, or the whole app in dark mode) use a copy with white lettering.
export default function Logo({ onDark = false, className, href }: LogoInterface) {
  const images = (
    <>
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
    </>
  );

  if (!href) {
    return <span className={cn("inline-flex h-8 shrink-0", className)}>{images}</span>;
  }

  // Links to another site (the M-Tap website) need a plain <a>; app pages use Next's Link.
  const linkClass = cn(
    "inline-flex h-8 w-fit shrink-0 rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
    className,
  );
  return href.startsWith("http") ? (
    <a href={href} className={linkClass} aria-label="M-Tap home">
      {images}
    </a>
  ) : (
    <Link href={href} className={linkClass} aria-label="M-Tap home">
      {images}
    </Link>
  );
}
