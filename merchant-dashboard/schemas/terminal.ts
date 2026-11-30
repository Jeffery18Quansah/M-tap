import { z } from "zod";

import { normalisePairingCode } from "@/lib/terminal";

export const pairTerminalFormSchema = z.object({
  kind: z.enum(["POD", "SOFTPOS"]),
  pairing_code: z
    .string()
    .refine(
      (value) => /^[0-9A-Z]{6}$/.test(normalisePairingCode(value)),
      "Enter the 6-character code shown on the device.",
    ),
});

export type PairTerminalFormValues = z.infer<typeof pairTerminalFormSchema>;
