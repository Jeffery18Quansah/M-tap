import { z } from "zod";

import { toGhanaE164 } from "@/lib/phone";

// The spec requires an administrative reason, logged to the database, for unfreezing a tag.
// A minimum length stops "ok" or "fixed" from being the whole record.
export const reasonFormSchema = z.object({
  reason: z.string().trim().min(15, "Write at least 15 characters so the audit log explains what happened."),
});

export type ReasonFormValues = z.infer<typeof reasonFormSchema>;

export const registerMerchantFormSchema = z.object({
  business_name: z.string().trim().min(2, "Enter the business name."),
  // Optional: left blank, the backend makes one up (MCH-1A2B3C).
  merchant_code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^(MCH[_-][A-Z0-9_-]{2,24})?$/, "Use the format MCH_NAME_01, or leave it blank for one to be made up."),
  settlement_msisdn: z
    .string()
    .trim()
    .refine((value) => toGhanaE164(value) !== null, "Enter a valid Ghana mobile number, e.g. 024 123 4567."),
});

export type RegisterMerchantFormValues = z.infer<typeof registerMerchantFormSchema>;

export const provisionTerminalFormSchema = z.object({
  merchant_id: z.string().min(1, "Choose the merchant this terminal belongs to."),
  terminal_identifier: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^(POD|SOFTPOS)_\d{2,4}$/, "Use the format POD_014 or SOFTPOS_03."),
  // Pods have a MAC address on the board; SoftPOS phones don't, so it may be left blank for them.
  hardware_mac: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^(([0-9A-F]{2}:){5}[0-9A-F]{2})?$/, "Enter the MAC address printed on the board, e.g. 24:6F:28:A1:3C:10."),
}).refine((values) => values.terminal_identifier.startsWith("SOFTPOS") || values.hardware_mac !== "", {
  path: ["hardware_mac"],
  message: "Enter the MAC address printed on the board, e.g. 24:6F:28:A1:3C:10.",
});

export type ProvisionTerminalFormValues = z.infer<typeof provisionTerminalFormSchema>;
