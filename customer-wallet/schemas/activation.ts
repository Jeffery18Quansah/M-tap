import { z } from "zod";

import { isValidUid, normaliseUid } from "@/lib/token";

export const manualUidFormSchema = z.object({
  uid: z
    .string()
    .trim()
    .refine((value) => isValidUid(normaliseUid(value)), "Enter the 14-character code printed on the packaging."),
});

export type ManualUidFormValues = z.infer<typeof manualUidFormSchema>;
