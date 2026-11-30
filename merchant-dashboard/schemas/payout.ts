import { z } from "zod";

import { toGhanaE164 } from "@/lib/phone";

export const payoutFormSchema = z
  .object({
    method: z.enum(["MOMO", "BANK"]),
    provider_code: z.string(),
    account_number: z.string().trim().min(1, "Enter the account number."),
  })
  .superRefine((values, context) => {
    if (!values.provider_code) {
      context.addIssue({
        code: "custom",
        path: ["provider_code"],
        message: values.method === "MOMO" ? "Choose your mobile network." : "Choose your bank.",
      });
    }

    // MoMo payouts go to a Ghana mobile number; bank accounts are 10–16 digits.
    const isValid =
      values.method === "MOMO"
        ? toGhanaE164(values.account_number) !== null
        : /^\d{10,16}$/.test(values.account_number.replace(/\s/g, ""));

    if (!isValid) {
      context.addIssue({
        code: "custom",
        path: ["account_number"],
        message:
          values.method === "MOMO"
            ? "Enter a valid Ghana mobile number, e.g. 024 123 4567."
            : "Enter a bank account number (10 to 16 digits).",
      });
    }
  });

export type PayoutFormValues = z.infer<typeof payoutFormSchema>;
