import { z } from "zod";

import { toGhanaE164 } from "@/lib/phone";

export const phoneFormSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, "Enter your business phone number.")
    .refine((value) => toGhanaE164(value) !== null, "Enter a valid Ghana number, e.g. 024 123 4567."),
});

export type PhoneFormValues = z.infer<typeof phoneFormSchema>;
