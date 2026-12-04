import { z } from "zod";

import { cedisTextToPesewas } from "@/lib/money";

// The backend accepts GH₵ 1.00 to GH₵ 10,000.00; the wallet offers up to GH₵ 5,000.00.
const MIN_DAILY_LIMIT_PESEWAS = 100;
const MAX_DAILY_LIMIT_PESEWAS = 500_000;

export const dailyLimitFormSchema = z.object({
  amount: z
    .string()
    .trim()
    .refine((value) => cedisTextToPesewas(value) !== null, "Enter an amount like 250 or 250.50.")
    .refine((value) => {
      const pesewas = cedisTextToPesewas(value) ?? 0;

      return pesewas >= MIN_DAILY_LIMIT_PESEWAS && pesewas <= MAX_DAILY_LIMIT_PESEWAS;
    }, "Choose a limit between GH₵ 1.00 and GH₵ 5,000.00."),
});

export type DailyLimitFormValues = z.infer<typeof dailyLimitFormSchema>;
