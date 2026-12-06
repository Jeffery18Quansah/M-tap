// The M-Tap website, where people come from by default.
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mtap.boronlabs.app";

export interface Place {
  href: string;
  label: string;
}

const STORAGE_KEY = "mtap:came-from";

// M-Tap addresses people may arrive from, and what to call them. The localhost ports are the dev servers.
const knownPlaces: Record<string, string> = {
  "mtap.boronlabs.app": "M-Tap website",
  "app.mtap.boronlabs.app": "M-Tap Wallet",
  "merchant.mtap.boronlabs.app": "merchant dashboard",
  "ops.mtap.boronlabs.app": "M-Tap console",
  "localhost:3003": "M-Tap website",
  "localhost:3000": "M-Tap Wallet",
  "localhost:3001": "merchant dashboard",
  "localhost:3002": "M-Tap console",
  "127.0.0.1:3003": "M-Tap website",
  "127.0.0.1:3000": "M-Tap Wallet",
  "127.0.0.1:3001": "merchant dashboard",
  "127.0.0.1:3002": "M-Tap console",
};

const defaultPlace: Place = { href: siteUrl, label: "M-Tap website" };

// "href|label", so React can compare snapshots as plain strings.
export const defaultCameFrom = `${defaultPlace.href}|${defaultPlace.label}`;

// Where this visit started: another M-Tap site or app if we came from one (remembered for the
// rest of the tab's visit, since moving around this app replaces the referrer), else the website.
export function readCameFrom(): string {
  try {
    const referrer = document.referrer ? new URL(document.referrer) : null;
    const label = referrer ? knownPlaces[referrer.host] : undefined;

    if (referrer && label && referrer.origin !== window.location.origin) {
      const value = `${referrer.href}|${label}`;
      window.sessionStorage.setItem(STORAGE_KEY, value);
      return value;
    }

    return window.sessionStorage.getItem(STORAGE_KEY) ?? defaultCameFrom;
  } catch {
    return defaultCameFrom;
  }
}

export function parsePlace(value: string): Place {
  const [href, label] = value.split("|");
  return href && label ? { href, label } : defaultPlace;
}
