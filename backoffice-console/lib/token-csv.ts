// NTAG213 UIDs are 7 bytes: 14 hex characters.
const UID_PATTERN = /^[0-9A-F]{14}$/;

// Keeps one upload to a size the browser and the backend can handle comfortably.
export const MAX_BATCH_ROWS = 50_000;

export interface UidProblem {
  line: number;
  value: string;
  reason: string;
}

export interface ParsedUidFile {
  valid: string[];
  invalid: UidProblem[];
  duplicates: UidProblem[];
  isTooLarge: boolean;
}

// "04:a3:8c:f2:19:68:80" or "04 A3 8C…" -> "04A38CF2196880"
export function normaliseUid(value: string): string {
  return value.replace(/[\s:"'-]/g, "").toUpperCase();
}

export function isValidUid(value: string): boolean {
  return UID_PATTERN.test(value);
}

// Reads the first column of each line. A first line that isn't a UID (e.g. "tag_uid") is treated as a header.
export function parseUidCsv(text: string): ParsedUidFile {
  const lines = text.split(/\r?\n/);
  const seen = new Set<string>();
  const result: ParsedUidFile = { valid: [], invalid: [], duplicates: [], isTooLarge: false };

  lines.forEach((line, index) => {
    const raw = line.split(",")[0]?.trim() ?? "";
    if (!raw) return;

    const uid = normaliseUid(raw);
    const lineNumber = index + 1;

    if (!isValidUid(uid)) {
      if (index === 0) return; // header row
      result.invalid.push({ line: lineNumber, value: raw, reason: "Not a 14-character hex UID" });
      return;
    }

    if (seen.has(uid)) {
      result.duplicates.push({ line: lineNumber, value: uid, reason: "Appears earlier in the file" });
      return;
    }

    seen.add(uid);
    result.valid.push(uid);
  });

  result.isTooLarge = result.valid.length > MAX_BATCH_ROWS;

  return result;
}
