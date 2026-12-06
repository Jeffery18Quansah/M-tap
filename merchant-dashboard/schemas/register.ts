import { z } from "zod";

import { businessCategories } from "@/lib/business";
import { toGhanaE164 } from "@/lib/phone";

const categoryValues = businessCategories.map((category) => category.value) as [string, ...string[]];

// Ghana Card numbers look like GHA-123456789-0.
const GHANA_CARD_PATTERN = /^GHA-\d{9}-\d$/;
// TINs from GRA are 11 characters, e.g. P0012345678 or C0012345678.
const TIN_PATTERN = /^[A-Z]\d{10}$/;

export const registerFormSchema = z.object({
  business_name: z.string().trim().min(2, "Enter your business name.").max(120, "Keep this under 120 characters."),
  business_category: z.enum(categoryValues, { error: "Choose the type of business." }),
  full_name: z.string().trim().min(2, "Enter your full name.").max(120, "Keep this under 120 characters."),
  phone: z
    .string()
    .trim()
    .min(1, "Enter your phone number.")
    .refine((value) => toGhanaE164(value) !== null, "Enter a valid Ghana number, e.g. 024 123 4567."),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter an email like you@example.com.")),
  ghana_card_number: z
    .string()
    .trim()
    .toUpperCase()
    .refine((value) => GHANA_CARD_PATTERN.test(value), "Enter it as printed, e.g. GHA-123456789-0."),
  tin_number: z
    .string()
    .trim()
    .toUpperCase()
    .refine((value) => value === "" || TIN_PATTERN.test(value), "A TIN is 11 characters, e.g. P0012345678."),
  accepts_terms: z.boolean().refine((value) => value, "Please accept the terms to continue."),
});

export type RegisterFormInput = z.input<typeof registerFormSchema>;
export type RegisterFormValues = z.output<typeof registerFormSchema>;
