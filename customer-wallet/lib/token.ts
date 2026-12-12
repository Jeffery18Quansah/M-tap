import type { TokenType } from "@/models/token";

// 04A38CF2196880 -> •••• 6880
export function maskUid(uid: string): string {
  return `•••• ${uid.slice(-4)}`;
}

export const tokenTypeLabels: Record<TokenType, string> = {
  PHYSICAL_TAG: "Sticker",
  PVC_CARD: "Card",
  VIRTUAL_HCE: "Phone",
};

// NFC readers report UIDs as "04:a3:8c:f2:19:68:80"; the backend wants "04A38CF2196880".
export function normaliseUid(raw: string): string {
  return raw.replace(/[^0-9a-f]/gi, "").toUpperCase();
}

export const UID_LENGTH = 14;

// As typed: 14 characters at most, in groups of four ("04A3 8CF2 1968 80"), like the packaging.
export function formatUidInput(raw: string): string {
  return (
    normaliseUid(raw)
      .slice(0, UID_LENGTH)
      .match(/.{1,4}/g)
      ?.join(" ") ?? ""
  );
}

// A tag UID is 7 bytes: 14 hexadecimal characters.
export function isValidUid(uid: string): boolean {
  return /^[0-9A-F]{14}$/.test(uid);
}

// Packaging QR codes hold a link like https://mtap.boronlabs.app/activate?uid=04A38CF2196880
export function uidFromQrText(text: string): string | null {
  try {
    const uid = new URL(text).searchParams.get("uid");
    const normalised = uid ? normaliseUid(uid) : "";

    return isValidUid(normalised) ? normalised : null;
  } catch {
    return null;
  }
}
