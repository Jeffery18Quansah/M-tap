import { z } from "zod";

import { toGhanaE164 } from "@/lib/phone";

export const linkNumberFormSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, "Enter your mobile money number.")
    .refine((value) => toGhanaE164(value) !== null, "Enter a valid Ghana number, e.g. 024 123 4567."),
  network: z.enum(["MTN", "TELECEL", "AT"], { error: "Choose your mobile money network." }),
});

export type LinkNumberFormValues = z.infer<typeof linkNumberFormSchema>;
