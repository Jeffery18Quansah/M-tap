import { z } from "zod";

// Matches the backend's limits (PATCH /customer/profile). Every field is optional.
const noMarkup = (value: string) => !/[<>]/.test(value);

export const profileFormSchema = z.object({
  full_name: z
    .string()
    .trim()
    .max(80, "Keep your name under 80 characters.")
    .refine(noMarkup, "Use letters, spaces and punctuation only."),
  preferred_name: z
    .string()
    .trim()
    .max(40, "Keep this under 40 characters.")
    .refine(noMarkup, "Use letters, spaces and punctuation only."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.union([z.literal(""), z.email("Enter an email like ama@example.com.")])),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
