import { z } from "zod";

import { toGhanaE164 } from "@/lib/phone";
import { networkForPhone, networkMismatch } from "@/lib/networks";

export const linkNumberFormSchema = z
  .object({
    phone: z
      .string()
      .trim()
      .min(1, "Enter your mobile money number.")
      .refine((value) => toGhanaE164(value) !== null, "Enter a valid Ghana number, e.g. 024 123 4567.")
      .refine((value) => toGhanaE164(value) === null || networkForPhone(value) !== null, "That isn't an MTN, Telecel or AT number. Check the number."),
    network: z.enum(["MTN", "TELECEL", "AT"], { error: "Choose your mobile money network." }),
  })
  .superRefine((values, ctx) => {
    const mismatch = networkMismatch(values.phone, values.network);
    if (mismatch) ctx.addIssue({ code: "custom", path: ["network"], message: mismatch });
  });

export type LinkNumberFormValues = z.infer<typeof linkNumberFormSchema>;
